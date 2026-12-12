{
    const header = document.querySelector('.site-header')
    const sections = [...document.querySelectorAll('[data-scroll-return]')]
    const revealBlocks = [...document.querySelectorAll('.scroll-reveal')]
    const returnBlocks = [...document.querySelectorAll('[data-scroll-return-block]')].map(block => ({
        block,
        section: block.closest('[data-scroll-return]'),
        projectCard: block.matches('.project-grid > .project-card')
    }))
    const desktopProjectRow = window.matchMedia('(min-width: 61rem)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sectionsAbove = new Set()
    const blocksAbove = new Set()
    let previousScroll = window.scrollY
    let framePending = false

    function clearBlockReturn(block) {
        block.classList.remove('is-returning-block', 'has-return-delay')
        block.style.removeProperty('--project-return-order')
    }

    // Layout coordinates stay fixed while the block or its ancestor animates.
    function getLayoutTop(block) {
        let top = block.offsetTop
        for (let parent = block.offsetParent; parent; parent = parent.offsetParent) {
            top += parent.offsetTop + parent.clientTop
        }
        return top
    }

    function checkDownwardReveal(scroll, viewportTop, descending) {
        const viewportBottom = scroll + window.innerHeight

        for (const block of revealBlocks) {
            if (!block.offsetParent) {
                block.classList.remove('reveal-pending', 'reveal-entered')
                continue
            }

            const blockTop = getLayoutTop(block)
            const pending = block.classList.contains('reveal-pending')
            if (blockTop >= viewportBottom + 1 && !pending) {
                block.classList.remove('reveal-entered')
                if (block.hasAttribute('data-scroll-return-block')) {
                    clearBlockReturn(block)
                }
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

    function checkReturningBlocks(scroll, viewportTop, returning) {
        const visibleTop = scroll + viewportTop
        const visibleBottom = scroll + window.innerHeight
        const sectionsEntering = new Set()
        const projectCardsReturning = []
        const groupProjectCards = desktopProjectRow.matches
        let projectRowReady = true

        for (const { block, section, projectCard } of returnBlocks) {
            if (!block.offsetParent) {
                blocksAbove.delete(block)
                clearBlockReturn(block)
                continue
            }

            const top = getLayoutTop(block)
            const height = block.offsetHeight
            const bottom = top + height

            if (bottom <= visibleTop - 1 && !blocksAbove.has(block)) {
                blocksAbove.add(block)
                clearBlockReturn(block)
                if (block.classList.contains('scroll-reveal')) {
                    block.classList.remove('reveal-entered')
                }
                continue
            }

            if (!blocksAbove.has(block)) continue

            const canReturn = returning && top < visibleBottom &&
                !block.matches(':target, :focus-within') && !block.closest('.reveal-entered')

            if (groupProjectCards && projectCard) {
                const visibleHeight = Math.min(bottom, visibleBottom) - Math.max(top, visibleTop)
                const ready = visibleHeight >= Math.min(96, height, visibleBottom - visibleTop)

                // Wait for all returning cards to clear the header far enough to show the sequence.
                if (canReturn) {
                    projectCardsReturning.push(block)
                    projectRowReady &&= ready
                } else if (ready || top >= visibleBottom) {
                    blocksAbove.delete(block)
                }
            } else if (bottom >= visibleTop + Math.min(20, height) && blocksAbove.delete(block) && canReturn) {
                block.classList.toggle('has-return-delay', sectionsEntering.has(section))
                block.classList.add('is-returning-block')
                sectionsEntering.add(section)
            }
        }

        if (projectRowReady) {
            projectCardsReturning.forEach((block, order) => {
                blocksAbove.delete(block)
                block.style.setProperty('--project-return-order', order)
                block.classList.add('is-returning-block')
            })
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
            checkReturningBlocks(scroll, viewportTop, returning)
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
        } else if (animationName === 'return-scroll-block' || animationName === 'return-project-card') {
            clearBlockReturn(target)
        }
    })

    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) {
            for (const block of revealBlocks) {
                block.classList.remove('reveal-pending', 'reveal-entered')
            }
            for (const { block } of returnBlocks) {
                clearBlockReturn(block)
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
