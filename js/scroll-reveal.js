{
    const header = document.querySelector('.site-header')
    const sections = [...document.querySelectorAll('[data-scroll-return]')]
    const revealBlocks = [...document.querySelectorAll('.scroll-reveal')]
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sectionsAbove = new Set()
    let previousScroll = window.scrollY
    let framePending = false

    function checkDownwardReveal(scroll, viewportTop, descending) {
        const viewportBottom = scroll + window.innerHeight

        for (const block of revealBlocks) {
            if (!block.offsetParent) {
                block.classList.remove('reveal-pending', 'reveal-entered')
                continue
            }

            // Use layout coordinates so the moving block cannot reset itself.
            let blockTop = block.offsetTop
            for (let parent = block.offsetParent; parent; parent = parent.offsetParent) {
                blockTop += parent.offsetTop + parent.clientTop
            }

            const pending = block.classList.contains('reveal-pending')
            if (blockTop >= viewportBottom + 1 && !pending) {
                block.classList.remove('reveal-entered')
                block.classList.add('reveal-pending')
            } else if (pending && blockTop < viewportBottom &&
                (!descending || blockTop <= viewportBottom - 48)) {
                block.classList.remove('reveal-pending')
                if (descending && blockTop + block.offsetHeight > scroll + viewportTop &&
                    !block.matches(':target, :focus-within')) {
                    block.classList.add('reveal-entered')
                }
            }
        }
    }

    function checkScrollMotion() {
        framePending = false
        const scroll = window.scrollY
        const returning = scroll < previousScroll && !reducedMotion.matches
        const descending = scroll > previousScroll
        const viewportTop = Math.max(0, header.getBoundingClientRect().bottom)
        previousScroll = scroll

        if (!reducedMotion.matches) {
            checkDownwardReveal(scroll, viewportTop, descending)
        }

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
            window.requestAnimationFrame(checkScrollMotion)
        }
    }

    document.addEventListener('animationend', ({ animationName, target }) => {
        if (animationName === 'reveal-on-scroll') {
            target.classList.remove('reveal-entered')
        }
    })

    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) {
            for (const block of revealBlocks) {
                block.classList.remove('reveal-pending', 'reveal-entered')
            }
        }
        queueScrollCheck()
    })

    checkScrollMotion()
    window.addEventListener('scroll', queueScrollCheck, { passive: true })
    window.addEventListener('resize', () => {
        previousScroll = window.scrollY
        queueScrollCheck()
    })
}
