// 导航栏滚动高亮
document.addEventListener('DOMContentLoaded', function() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    function updateActiveNav() {
        const scrollPosition = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('text-blue-600', 'border-blue-600');
                    link.classList.add('text-slate-600', 'border-transparent');
                    
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.remove('text-slate-600', 'border-transparent');
                        link.classList.add('text-blue-600', 'border-blue-600');
                    }
                });
            }
        });
    }
    
    window.addEventListener('scroll', updateActiveNav);
    updateActiveNav();
    
    // 滚动动画
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in-up');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });
    
    // Mermaid 已移除（改为内联 SVG）
});

// 主题切换（白天 / 夜间）
(function () {
    var root = document.documentElement;
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;

    function apply(theme) {
        root.setAttribute("data-theme", theme);
        btn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
        btn.setAttribute("title", theme === "light" ? "切换到夜间模式" : "切换到白天模式");
        btn.setAttribute("aria-label", theme === "light" ? "切换到夜间模式" : "切换到白天模式");
    }

    apply(root.getAttribute("data-theme") === "light" ? "light" : "dark");

    btn.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
        root.classList.add("theme-anim");
        apply(next);
        try { localStorage.setItem("ai-knowledge-theme", next); } catch (e) {}
        window.setTimeout(function () { root.classList.remove("theme-anim"); }, 420);
    });
})();
