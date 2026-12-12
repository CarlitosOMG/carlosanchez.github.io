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

{
    const header = document.querySelector('.site-header')
    const sections = [...document.querySelectorAll('[data-scroll-return]')]
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sectionsAbove = new Set()
    let previousScroll = window.scrollY
    let framePending = false

    function checkScrollReturn() {
        framePending = false
        const scroll = window.scrollY
        const returning = scroll < previousScroll && !reducedMotion.matches
        const viewportTop = Math.max(0, header.getBoundingClientRect().bottom)
        previousScroll = scroll

        for (const section of sections) {
            // Layout offsets stay fixed while the content inside the section animates.
            const contentTop = section.getBoundingClientRect().top + section.firstElementChild.offsetTop

            if (contentTop < viewportTop - 32 && !sectionsAbove.has(section)) {
                sectionsAbove.add(section)
                section.classList.remove('is-scroll-returning')
            } else if (contentTop >= viewportTop + 32 && sectionsAbove.delete(section) &&
                returning && contentTop < window.innerHeight) {
                section.classList.add('is-scroll-returning')
            }
        }
    }

    function queueScrollCheck() {
        if (!framePending) {
            framePending = true
            window.requestAnimationFrame(checkScrollReturn)
        }
    }

    checkScrollReturn()
    window.addEventListener('scroll', queueScrollCheck, { passive: true })
    window.addEventListener('resize', () => {
        previousScroll = window.scrollY
        queueScrollCheck()
    })
}
