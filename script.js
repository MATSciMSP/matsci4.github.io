(function () {
    /* ===== MOTION CONTROLS: edit values here ===== */
    var CONFIG = {
        panDown: 0.4,          // How far the diagram pans down after drawing (0.56 = 56% of screen height)
        dimMax: 0.9,            // How dark the hero gets as you scroll away (0 to 1)
        textRise: 70,            // px the title drifts up while scrolling
        logoSwapStart: 0.55,    // Scroll point where logo changes to MATSci 4.0 (0 to 1)
        logoSwapLen: 0.35       // How long the logo change takes (0 to 1)
    };
    var stage = document.getElementById("stage");
    var lines = document.querySelectorAll("h1 .ln span");
    /* ===================== WORDMARK ANIMATION ===================== */
    // MATSci 4.0 wordmark: outline draw, hatch fill, rolling digit
    var LH = 320,
        LEN = 1700,
        wm = document.getElementById("wm");

    var ol = ["tMat", "tSci", "d1", "tDot"].map(function (i) {
        return document.getElementById(i);
    });
    function layout() {
        var gap = 80,
            pad = 34,
            x = pad,
            g = function (i) {
                return document.getElementById(i);
            };
        var tm = g("tMat"),
            ts = g("tSci"),
            dt = g("tDot"),
            ds = ["d1", "d2", "d3", "d4"].map(g);
        tm.setAttribute("x", x);
        x += tm.getComputedTextLength() + 4;
        ts.setAttribute("x", x);
        x += ts.getComputedTextLength() + gap;
        var dw = Math.max.apply(null, ds.map(function (d) {
            return d.getComputedTextLength();
        }));
        ds.forEach(function (d) {
            d.setAttribute(
                "x",
                x + (dw - d.getComputedTextLength()) / 2
            );
        });
        g("ncr").setAttribute("x", x - 10);
        g("ncr").setAttribute("width", dw + 20);
        x += dw;
        dt.setAttribute("x", x);
        x += dt.getComputedTextLength() + pad;
        wm.setAttribute("viewBox", "0 0 " + x + " " + LH);
    }
    layout();
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(layout);
    }
    /* ===================== INITIAL GSAP SETUP ===================== */
    gsap.set("#diagram", {
        xPercent: -50,
        yPercent: -50,
        y: 0
    });
    gsap.set(ol, {
        strokeDasharray: LEN,
        strokeDashoffset: LEN
    });
    gsap.set("#tSci", {
        fillOpacity: 0
    });
    gsap.set(lines, {
        yPercent: 110
    });
    gsap.set([".sub", ".cta"], {
        opacity: 0,
        y: 24
    });
    gsap.set(".replay", {
        opacity: 0
    });
    /* ===================== INTRO ANIMATION TIMELINE ===================== */
    var tl = gsap.timeline({
        paused: true,
        defaults: {
            ease: "power2.inOut"
        },
        onComplete: function () {
            document.documentElement.style.overflow = "";
        }
    });
    tl.to(ol, {
        strokeDashoffset: 0,
        duration: 2.2,
        stagger: 0.25,
        ease: "power1.inOut"
    }, 0.2)
    .to("#tSci", {
        fillOpacity: 1,
        duration: 1.2,
        ease: "power1.in"
    }, 1.6)
    .to("#roll", {
        keyframes: [
            {
                y: -LH,
                duration: 0.45,
                ease: "power2.inOut"
            },
            {
                y: -2 * LH,
                duration: 0.45,
                ease: "power2.inOut"
            },
            {
                y: -3 * LH,
                duration: 0.45,
                ease: "power2.inOut"
            }
        ]
    }, 2.4)
    .set(ol, {
        strokeDasharray: "none"
    }, 3.3)
    .set(".replay", {
        opacity: 0
    }, 0)
    .set("#diagram", {
        y: 0
    }, 0)
    .to("#diagram", {
        y: function () {
            return stage.clientHeight * CONFIG.panDown;
        },
        duration: 1.9,
        ease: "power3.inOut"
    }, "+=0.35")
    .to(lines, {
        yPercent: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: "power4.out"
    }, "-=1.0")
    .to(".sub", {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out"
    }, "-=0.6")
    .to(".cta", {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out"
    }, "-=0.65")
    .to(".replay", {
        opacity: 1,
        duration: 0.6
    }, "-=0.3");
    /* ===================== REDUCED MOTION SUPPORT ===================== */
    if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) {
        tl.progress(1);
    } else {
        document.documentElement.style.overflow = "hidden";
        tl.play(0);
    }
    /* ===================== REPLAY INTRO ===================== */
    document.getElementById("replay").onclick = function () {
        window.scrollTo({
            top: 0,
            behavior: "instant"
        });
        document.documentElement.style.overflow = "hidden";
        gsap.set(ol, {
            strokeDasharray: LEN,
            strokeDashoffset: LEN
        });
        gsap.set("#roll", {
            y: 0
        });
        gsap.set(".replay", {
            opacity: 0
        });
        gsap.set("#tSci", {
            fillOpacity: 0
        });
        gsap.set("#diagram", {
            y: 0
        });
        gsap.set(lines, {
            yPercent: 110
        });
        gsap.set([".sub", ".cta"], {
            opacity: 0,
            y: 24
        });
        tl.invalidate().restart();
    };
    /* ===================== RESIZE HANDLER ===================== */
    window.addEventListener("resize", function () {
        if (tl.progress() === 1) {
            gsap.set("#diagram", {
                y: stage.clientHeight * CONFIG.panDown
            });
        }
    });
    /* ===================== SCROLL-DRIVEN ANIMATIONS ===================== */
    // Hero dim, header bar and logo swap
    var hdr = document.querySelector("header"),
        dim = document.getElementById("dim"),
        la = document.querySelector(".logo .a"),
        lb = document.querySelector(".logo .b"),
        ht = document.getElementById("hero"),
        trk = document.querySelector(".track");
    trk.innerHTML += trk.innerHTML;
    var rib = document.getElementById("ribbon"),
        tabs = [].slice.call(rib.querySelectorAll("a")),
        secs = tabs.map(function (a) {
            return document.querySelector(a.getAttribute("href"));
        });
    function cl(v) {
        return Math.min(1, Math.max(0, v));
    }
    function onScroll() {
        var PG = document.documentElement.classList.contains("pg"),
            p = PG ? 1 : cl(window.scrollY / stage.offsetHeight);
        dim.style.opacity = (p * CONFIG.dimMax).toFixed(3);
        ht.style.transform =
            "translateY(" + (-p * CONFIG.textRise).toFixed(1) + "px)";
        hdr.style.setProperty(
            "--hb",
            cl((p - CONFIG.logoSwapStart) / 0.25).toFixed(3)
        );
        var t = cl(
                (p - CONFIG.logoSwapStart) / CONFIG.logoSwapLen
            ),
            e = t * t * (3 - 2 * t);
        la.style.transform =
            "translateY(" + (-e * 110).toFixed(1) + "%)";
        la.style.opacity = (1 - e).toFixed(3);
        lb.style.transform =
            "translateY(" + ((1 - e) * 110).toFixed(1) + "%)";
        lb.style.opacity = e.toFixed(3);
        var rt = PG ? 999 : rib.getBoundingClientRect().top;
        hdr.style.setProperty(
            "--push",
            Math.min(78, Math.max(0, 78 - rt)) + "px"
        );
        hdr.classList.toggle("dk", rt <= 44);
        var lim = rib.offsetHeight + 80,
            k = 0;
        secs.forEach(function (s, i) {
            if (s.getBoundingClientRect().top <= lim) {
                k = i;
            }
        });
        if (
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 4
        ) {
            k = secs.length - 1;
        }
        tabs.forEach(function (a, i) {
            a.classList.toggle("on", i === k);
        });
    }
    window.addEventListener("scroll", onScroll, {
        passive: true
    });
    window.addEventListener("resize", onScroll);
    onScroll();
    /* ===================== MENU OVERLAY ===================== */
    var menu = document.getElementById("menu"),
        btn = document.getElementById("menuBtn"),
        items = menu.querySelectorAll("a span");
    function open() {
        menu.style.visibility = "visible";
        btn.setAttribute("aria-expanded", "true");
        gsap.to(menu, {
            clipPath: "inset(0 0 0% 0)",
            duration: 0.8,
            ease: "power4.inOut"
        });
        gsap.fromTo(
            items,
            {
                yPercent: 105
            },
            {
                yPercent: 0,
                duration: 0.9,
                stagger: 0.07,
                delay: 0.35,
                ease: "power4.out"
            }
        );
    }
    function close() {
        btn.setAttribute("aria-expanded", "false");
        gsap.to(menu, {
            clipPath: "inset(0 0 100% 0)",
            duration: 0.7,
            ease: "power4.inOut",
            onComplete: function () {
                menu.style.visibility = "hidden";
            }
        });
    }
    btn.onclick = open;
    document.getElementById("menuClose").onclick = close;
    menu.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", close);
    });
    /* ===================== GALLERY: DRAG & ARROWS ===================== */
    var g = document.getElementById("gal"),
        dn = false,
        sx = 0,
        sl = 0;
    g.addEventListener("pointerdown", function (e) {
        if (e.pointerType !== "mouse") {
            return;
        }
        dn = true;
        sx = e.clientX;
        sl = g.scrollLeft;
        g.classList.add("drag");
    });
    g.addEventListener("pointermove", function (e) {
        if (dn) {
            g.scrollLeft = sl - (e.clientX - sx);
        }
    });
    window.addEventListener("pointerup", function () {
        dn = false;
        g.classList.remove("drag");
    });
    document.getElementById("gprev").onclick = function () {
        g.scrollBy({
            left: -g.clientWidth * 0.6,
            behavior: "smooth"
        });
    };
    document.getElementById("gnext").onclick = function () {
        g.scrollBy({
            left: g.clientWidth * 0.6,
            behavior: "smooth"
        });
    };
    /* ===================== PICTURE ZOOM (LIGHTBOX) ===================== */
    // Click the expand button on a card: the picture zooms up over a dark backdrop.
    // Close it with the X, by clicking the dark area, or with the Esc key.
    // Add data-img="images/yourfile.jpg" to a card in index.html to put a picture on it.
    var zb = document.getElementById("lb");
    if (!zb) {
        // builds the zoom box itself if the HTML line is missing
        zb = document.createElement("div");
        zb.className = "lb";
        zb.id = "lb";
        zb.innerHTML = '<div class="lbc" id="lbc"><span id="lbl"></span>' +
            '<button class="lbx" id="lbx" aria-label="Close picture">&#10005;</button></div>';
        document.body.appendChild(zb);
    }
    if (getComputedStyle(zb).position !== "fixed") {
        // adds the zoom styles itself if they are missing from style.css
        var zs = document.createElement("style");
        zs.textContent =
            ".gc{background-size:cover;background-position:center}" +
            ".gc i{cursor:pointer}" +
            ".lb{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.78);display:none;place-items:center}" +
            ".lb.on{display:grid}" +
            ".lbc{--ar:.8;position:relative;width:min(90vw,calc(86vh * var(--ar)));aspect-ratio:var(--ar);" +
            "border-radius:22px;overflow:hidden;background-size:cover;background-position:center;background-color:#222;" +
            "display:grid;place-items:center;color:#fff;font-size:var(--gal-label-size,28px);letter-spacing:.05em;text-transform:uppercase}" +
            ".lbx{position:absolute;top:16px;right:16px;width:44px;height:44px;border:0;border-radius:50%;" +
            "background:rgba(0,0,0,.6);color:#fff;font-size:20px;line-height:1;cursor:pointer}";
        document.head.appendChild(zs);
    }
    var lbc = document.getElementById("lbc"),
        lbl = document.getElementById("lbl"),
        lastCard = null;
    [].slice.call(document.querySelectorAll(".gc")).forEach(function (c) {
        var s = c.getAttribute("data-img");
        if (s) {
            c.style.backgroundImage = 'url("' + s + '")';
        }
        var z = c.querySelector("i");
        if (z) {
            z.setAttribute("role", "button");
            z.setAttribute("tabindex", "0");
            z.setAttribute("aria-label", "Zoom picture");
        }
    });
    function showLB(card, ar) {
        var r = card.getBoundingClientRect(),
            src = card.getAttribute("data-img"),
            sp = card.querySelector("span");
        lbc.style.backgroundImage = src ? 'url("' + src + '")' : getComputedStyle(card).backgroundImage;
        lbl.textContent = src ? "" : (sp ? sp.textContent : "");
        lbc.style.setProperty("--ar", ar);
        lastCard = card;
        zb.classList.add("on");
        document.documentElement.style.overflow = "hidden";
        gsap.set(lbc, { x: 0, y: 0, scale: 1 });
        var f = lbc.getBoundingClientRect();
        gsap.fromTo(zb, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.out" });
        gsap.fromTo(lbc, {
            x: r.left + r.width / 2 - f.left - f.width / 2,
            y: r.top + r.height / 2 - f.top - f.height / 2,
            scale: r.width / f.width
        }, { x: 0, y: 0, scale: 1, duration: 0.6, ease: "power3.out" });
    }
    function openLB(card) {
        var src = card.getAttribute("data-img");
        if (!src) {
            showLB(card, 0.8);
            return;
        }
        var im = new Image();
        im.onload = function () {
            showLB(card, im.naturalWidth / im.naturalHeight);
        };
        im.onerror = function () {
            showLB(card, 0.8);
        };
        im.src = src;
    }
    function closeLB() {
        if (!zb.classList.contains("on")) {
            return;
        }
        var r = lastCard.getBoundingClientRect(),
            f = lbc.getBoundingClientRect();
        gsap.to(lbc, {
            x: r.left + r.width / 2 - f.left - f.width / 2,
            y: r.top + r.height / 2 - f.top - f.height / 2,
            scale: r.width / f.width,
            duration: 0.45,
            ease: "power3.inOut"
        });
        gsap.to(zb, {
            opacity: 0,
            duration: 0.45,
            onComplete: function () {
                zb.classList.remove("on");
                document.documentElement.style.overflow = "";
            }
        });
    }
    document.addEventListener("click", function (e) {
        var z = e.target.closest && e.target.closest(".gc i");
        if (z) {
            openLB(z.parentNode);
            return;
        }
        if (e.target === zb || (e.target.closest && e.target.closest("#lbx"))) {
            closeLB();
        }
    });
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            closeLB();
        }
        if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".gc i")) {
            e.preventDefault();
            openLB(e.target.parentNode);
        }
    });
    /* ===================== PEOPLE: EDIT NAMES AND ROLES HERE ===================== */
    var PEOPLE = [
        [
            "Faculty Coordinators",
            [
                ["Prof. Raj Ganesh S Pala", "Head of the Department (MSP) and Dept. of Chemical Engineering","images/pala.jpg"],
                ["Prof. Siddhartha Panda", "Dept. of Materials Science Programme and Dept. of Chemical Engineering","images/siddhartha.jpg"],
                ["Prof. Sri Sivakumar", "Dept. of Materials Science Programme and Dept. of Chemical Engineering","images/sivakumar.jpg"],
                ["Prof. Kamal K. Kar", "Dept. of Materials Science Programme and Dept. of Mechanical Engineering","images/kamal.jpg"],
                ["Prof. Pritam Chakraborty", "Dept of Materials Science Programme and Dept. of Aerospace Engineering","images/pritam.jpg"],
                ["Prof. Dr.-Ing. M. Jaleel Akhtar", "Dept. of Materials Science Programme and Dept. of Electrical Engineering","images/jaleel.png"],
                ["Prof. Rajeev Gupta", "Dept. of Materials Science Programme and Dept. of Physics","images/rajeev.jpg"],
                ["Dr. Amit K. Verma", "Dept. of Materials Science Programme and Dept. of Electrical Engineering","images/amit.jpg"],
                ["Dr. Manjesh K. Singh", "Dept. of Materials Science Programme and Dept. of Mechanical Engineering","images/manjesh.jpg"],
                ["Dr. Rohit Medwal", "Dept. of Materials Science Programme and Dept. of Physics","images/medwal.jpg"]
            ]
        ],
        [
            "Student Organisers",
            [
                ["Monisha Srivastava", "Overall Coordinator, DPGC PhD Student Nominee","images/monisha.png"],
                ["Mahesh Dash", "Overall Coordinator, DPGC MTech Student Nominee","images/mahesh.png"],
                ["Bapi Ghorui", "Overall Coordination", "images/bapi.png"],
                ["Yogesh RG Singh", "Coordinator", "images/yogesh.png"],
                ["Sourav Sharma", "Design (POC), Presentations (Oral/Posters)","images/sourav.png"],
                ["Roshan K. Pujahari", "Accounts (POC), Fooding, Logistics","images/roshan.png"],
                ["Sovan Gorai", "Website Development (POC)","images/sovan.png"],
                ["Anshuman Singh", "Fooding (POC)","images/anshuman.png"],
                ["Alok K. Yadav", "Printing (POC), ","images/alok.png"],
                ["Abdul Gaffar", "Student-Alumni Interaction (POC)","images/gaffar.png"],
                ["Unnati Parmar", "Cultural (POC)","images/unnati.png"],
                ["Vaibhav Singh", "Sponsorship (POC)","images/vaibhav.png"],
                ["Neha Yadav", "Design, Presentation (Oral/Posters) (POC)","images/neha.png"],
                ["Uroos Lubna", "Anchoring (POC), Design, Presentation (Oral/Posters)","images/uroos.png"],
                ["Yerri Maheswar Reddy", "Fooding, Logistics (POC)", "images/yerri.png"],
                ["Anupama Prajapati", "Presentations (Oral/Posters)", "images/anupama.png"],
                ["Mrinmoy Jyoti Barman", "Sponsorship (POC)", "images/mrinmoy.png"],
                ["Jayant Kumar", "Printing", "images/jayant.png"],
                ["Nayanika", "Anchoring", "images/nayanika.png"],
                ["Ashima", "Cultural, Design, Fooding", "images/ashima.png"],
                ["Rohan Gupta", "Cultural", "images/rohan.png"],
                ["Ashish Kaushal", "Design, Website Management", "images/ashish.png"],
                ["Ayush Mani Tripathi", " Fooding, Student-Alumni Interaction", "images/ayush.png"],
                ["Sarath Pathur", "Printing", "images/sarath.png"],
                ["Saurav Kumar Sahoo", "Design, Fooding", "images/saurav.png"],
                ["Bhawana", "Accounts, Fooding", "images/bhawana.png"],
                ["Faizan Khan", "Anchoring, Student-Alumni Interaction", "images/faizan.png"],
                ["Gaddam Venkatasai Karthik", "Fooding, Logistics, , Printing", "images/gaddam.png"],
                ["Gokul Chawla", "Student-Alumni Interaction", "images/gokul.png"],
                ["Kirti Anand", "Cultural, Design, Presentations (Oral/Posters)", "images/kirti.png"],
                ["Krithik Raj", "Accounts, Sponsorship Management", "images/krithik.png"],
                ["Nivedh Pratheesh", "Accounts, Fooding, Printing", "images/nivedh.png"],
                ["Sanya Sandilya", "Anchoring, Cultural, Fooding", "images/sanya.png"],
                ["Abhishek Kumar Barik ", "Printing", "images/abhishek.png"],
                ["Mukesh Kumar Sharma", "Sponsorship ", "images/mukesh.png"],
                ["Shiel Nathan", "Accounts, Design, Sponsorship Management", "images/shiel.png"],
                ["Suraj Patel", "Fooding", "images/suraj.png"],
                ["Vaishnav Gopakumar Pillai", "Anchoring, Cultural", "images/vaishnav.png"],
                ["Vishnu P V", "Design, Fooding, Printing", "images/vishnu.png"],
                ["Vivek Kumar", "Accounts,  Fooding, Logistics", "images/vivek.png"]
            ]
        ]
    ];
    document.getElementById("team-grid").innerHTML = PEOPLE.map(function (gp) {
        return '<div class="grp">' +
            '<h3>' + gp[0] + '</h3>' +
            '<div class="spk">' +
            gp[1].map(function (m) {
                return '<div>' +
                    '<div class="av">' +
                    (
                        m[2]
                            ? '<img src="' + m[2] + '" alt="' + m[0] + '" loading="lazy">'
                            : ''
                    ) +
                    '</div>' +
                    m[0] +
                    '<small>' + m[1] + '</small>' +
                    '</div>';
            }).join("") +
            '</div>' +
            '</div>';
    }).join("");
    /* ===================== STUDENT FILTER (arrows beside the "Student Organisers" heading) ===================== */
    // Each filter is [text shown on the button, pattern checked against the member's role text].
    // The pattern also catches spelling variants (e.g. "Alumini", "Sponsorship", "Website Development").
    var FILTERS = [
        ["All", null],
        ["Overall Coordination", /ov+erall coordinat/i],
        ["POCs", /poc/i],
        ["Anchoring", /anchoring/i],
        ["Accounts", /accounts/i],
        ["Website Management", /website (management|development)/i],
        ["Cultural", /cultural/i],
        ["Design", /design/i],
        ["Fooding", /fooding/i],
        ["Logistics", /logistics/i],
        ["Presentations (Oral/Posters)", /presentations? *\(oral/i],
        ["Printing", /printing/i],
        ["Sponsorship Management", /sponsorship/i],
        ["Student-Alumni Interaction", /student[- ]alumi?ni interaction/i]
    ];
    (function () {
        var grp = document.querySelectorAll("#team-grid .grp")[1];   // the Student Organisers group
        if (!grp) {
            return;
        }
        var h = grp.querySelector("h3"),
            grid = grp.querySelector(".spk"),
            members = PEOPLE[1][1],
            k = 0;
        var head = document.createElement("div");
        head.className = "ghead";
        h.parentNode.insertBefore(head, h);
        head.appendChild(h);
        head.insertAdjacentHTML("beforeend",
            '<div class="tfilter" role="group" aria-label="Filter organisers by role">' +
            '<button type="button" class="tf-prev" aria-label="Previous role">&#8592;</button>' +
            '<span class="tf-label" aria-live="polite"></span>' +
            '<button type="button" class="tf-next" aria-label="Next role">&#8594;</button></div>');
        var label = head.querySelector(".tf-label");
        function card(m) {
            return '<div><div class="av">' +
                (m[2] ? '<img src="' + m[2] + '" alt="' + m[0] + '" loading="lazy">' : '') +
                '</div>' + m[0] + '<small>' + m[1] + '</small></div>';
        }
        function render() {
            var f = FILTERS[k],
                list = members.filter(function (m) {
                    return !f[1] || f[1].test(m[1]);
                });
            label.textContent = f[0];
            grid.innerHTML = list.length ? list.map(card).join("") : '<p class="tf-empty">No members listed for this role yet.</p>';
            grid.classList.remove("tfade");
            void grid.offsetWidth;
            grid.classList.add("tfade");
        }
        head.querySelector(".tf-prev").onclick = function () {
            k = (k - 1 + FILTERS.length) % FILTERS.length;
            render();
        };
        head.querySelector(".tf-next").onclick = function () {
            k = (k + 1) % FILTERS.length;
            render();
        };
        render();
    })();
    /* ===================== PAGE ROUTER ===================== */
    // Sections scroll normally.
    // Organising Team / Submissions open as separate pages.
    var root = document.documentElement,
        views = [].slice.call(document.querySelectorAll(".pagev"));
    function isPage(n) {
        return views.some(function (v) {
            return v.id === n;
        });
    }
    function show(n) {
        var pg = isPage(n);
        root.style.overflow = "";
        root.classList.toggle("pg", pg);
        views.forEach(function (v) {
            v.classList.toggle("on", v.id === n);
        });
        if (pg) {
            window.scrollTo({
                top: 0,
                behavior: "instant"
            });
            onScroll();
        } else {
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    var s = document.getElementById(n);
                    if (s) {
                        s.scrollIntoView({
                            behavior: "smooth"
                        });
                    }
                });
            });
        }
    }
    /* ===================== INTERNAL LINK HANDLING ===================== */
    document.addEventListener("click", function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#"]');
        if (!a) {
            return;
        }
        var n = a.getAttribute("href").slice(1);
        if (!n) {
            e.preventDefault();
            return;
        }
        if (!document.getElementById(n)) {
            return;
        }
        e.preventDefault();
        try {
            history.replaceState(null, "", "#" + n);
        } catch (x) {
            // Ignore history update errors.
        }
        show(n);
    });
    /* ===================== HASH CHANGE HANDLING ===================== */
    window.addEventListener("hashchange", function () {
        var n = location.hash.slice(1);
        if (n && document.getElementById(n)) {
            show(n);
        }
    });
    if (isPage(location.hash.slice(1))) {
        show(location.hash.slice(1));
    }
    /* ===================== KEYBOARD CONTROLS ===================== */
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            close();
        }
    });
})();
