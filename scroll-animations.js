(function() {
    var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    function attach() {
        var nodes = document.querySelectorAll('.reveal');
        nodes.forEach(function(node) { observer.observe(node); });
    }

    document.addEventListener('DOMContentLoaded', function() {
        // Auto-tag common sections/cards if not already tagged
        var selectors = [
            '.about-section .about-content',
            '.values-section .value-card',
            '.facilities-section .facility-card',
            '.team-section .team-member',
            '.coaches-grid .coach-card',
            '.classes-grid .class-card',
            '.contact-grid .contact-card',
            '.faq-grid .faq-item',
            '.social-grid .social-card',
            '.appointment-form'
        ];
        selectors.forEach(function(sel) {
            document.querySelectorAll(sel).forEach(function(el) {
                if (!el.classList.contains('reveal')) el.classList.add('reveal');
            });
        });
        attach();
    });
})();


