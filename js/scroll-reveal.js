{
    const nativeTrigger = CSS.supports('timeline-trigger: --reveal view(block 0px 10%) cover') &&
        CSS.supports('animation-trigger: --reveal play-once') &&
        CSS.supports('trigger-scope: --reveal')

    if (!nativeTrigger && 'IntersectionObserver' in window &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    entry.target.classList.remove('reveal-pending')
                    entry.target.classList.add('reveal-entered')
                    observer.unobserve(entry.target)
                }
            }
        }, { rootMargin: '0px 0px -48px 0px' })

        for (const block of document.querySelectorAll('.scroll-reveal')) {
            if (block.getBoundingClientRect().top >= window.innerHeight) {
                block.classList.add('reveal-pending')
                observer.observe(block)
            }
        }
    }
}
