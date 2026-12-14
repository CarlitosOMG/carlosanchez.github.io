{
    const header = document.querySelector('.site-header')
    const portraitDeck = document.querySelector('.hero-visual')
    const sections = [...document.querySelectorAll('[data-scroll-return]')]
    const revealBlocks = [...document.querySelectorAll('.scroll-reveal')]
    const returnBlocks = [...document.querySelectorAll('[data-scroll-return-block]')].map(block => ({
        block,
        section: block.closest('[data-scroll-return]'),
        projectCard: block.matches('.project-grid > .project-card')
    }))
    const tagStacks = [...document.querySelectorAll('#proyectos .tags, #habilidades .tags')]
        .map(list => ({
            list,
            card: list.closest('.project-card'),
            returnBlock: list.closest('[data-scroll-return-block]'),
            rows: []
        }))
    const desktopProjectRow = window.matchMedia('(min-width: 61rem)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sectionsAbove = new Set()
    const blocksAbove = new Set()
    let portraitOpened = false
    let portraitAbove = false
    let portraitDealStart = window.scrollY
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

    function checkPortraitMotion(scroll, viewportTop, descending, returning) {
        const { top, bottom, height } = portraitDeck.getBoundingClientRect()
        const viewportBottom = window.innerHeight
        const visibleHeight = Math.min(bottom, viewportBottom) - Math.max(top, viewportTop)
        const dealLine = viewportTop + 80

        if (visibleHeight <= 0) {
            portraitAbove = bottom <= viewportTop
            portraitDealStart = portraitAbove ? null : scroll
            portraitDeck.classList.remove('is-portrait-opening', 'is-portrait-reopening', 'is-portrait-dealing')
            return
        }

        const firstEntry = !portraitOpened && !portraitAbove &&
            visibleHeight >= Math.min(112, height, viewportBottom - viewportTop)
        // The frame extends above the portrait. Use its resting inset to time the replay.
        const frameReturning = returning && portraitAbove &&
            top + parseFloat(getComputedStyle(portraitDeck, '::before').top) >= viewportTop + 1

        if (firstEntry || frameReturning) {
            portraitOpened = true
            portraitAbove = false
            portraitDeck.classList.add(frameReturning ? 'is-portrait-reopening' : 'is-portrait-opening')
        }

        // Let the portrait come back into view and wait for a sustained descent.
        if (scroll === 0 || top > dealLine + 16) {
            portraitDealStart = Math.min(portraitDealStart ?? scroll, scroll)
        } else if (top <= dealLine && descending &&
            portraitDealStart !== null && scroll - portraitDealStart >= 72 &&
            !portraitDeck.matches('.is-portrait-opening, .is-portrait-reopening, .is-portrait-dealing')) {
            portraitDealStart = null
            portraitDeck.classList.add('is-portrait-dealing')
        }
    }

    function layoutTagStack(stack) {
        const rows = []
        let row
        let rowTop = null

        for (const tag of stack.list.children) {
            const tagTop = tag.offsetTop
            if (tagTop !== rowTop) {
                rowTop = tagTop
                row = { tags: [], edge: null, entering: false }
                rows.push(row)
            }
            row.tags.push(tag)
        }

        const sameRows = rows.length === stack.rows.length && rows.every(({ tags }, index) => {
            const previousTags = stack.rows[index].tags
            return tags.length === previousTags.length && tags.every((tag, position) => tag === previousTags[position])
        })
        if (sameRows) return

        stack.rows = rows
        for (const { tags } of rows) {
            tags.forEach((tag, index) => {
                tag.classList.remove('is-tag-stack-pending', 'is-tag-stack-opening')
                tag.style.setProperty('--tag-index', index)
            })
        }
    }

    function checkTagStacks(scroll, viewportTop, descending, returning) {
        const viewportBottom = window.innerHeight
        let checkAgain = false

        for (const stack of tagStacks) {
            const { list, card, returnBlock, rows } = stack
            const movingParent = list.closest('.reveal-entered, .is-returning-block')
            const parentIsMoving = movingParent && getComputedStyle(movingParent).animationName !== 'none'
            const cardIsLegible = !card || Number(getComputedStyle(card).opacity) >= 0.8
            const returnDelay = returnBlock?.classList.contains('is-returning-block')
                ? getComputedStyle(returnBlock).animationDelay
                : '0ms'

            for (const row of rows) {
                const first = row.tags[0]
                const layoutTop = getLayoutTop(first) - scroll
                const layoutBottom = layoutTop + first.offsetHeight
                let top = Infinity
                let bottom = -Infinity

                for (const tag of row.tags) {
                    const rect = tag.getBoundingClientRect()
                    top = Math.min(top, rect.top)
                    bottom = Math.max(bottom, rect.bottom)
                }

                const edge = Math.max(bottom, layoutBottom) <= viewportTop ? 'above'
                    : Math.min(top, layoutTop) >= viewportBottom ? 'below' : null
                if (edge) {
                    if (row.edge !== edge) {
                        row.edge = edge
                        row.entering = false
                        for (const tag of row.tags) {
                            tag.classList.remove('is-tag-stack-opening')
                            tag.classList.add('is-tag-stack-pending')
                        }
                    }
                    continue
                }
                if (!row.edge) continue

                const fromAbove = row.edge === 'above'
                if (returning || descending) row.entering = fromAbove ? returning : descending
                const visibleHeight = Math.min(bottom, viewportBottom) - Math.max(top, viewportTop)
                const enoughVisible = visibleHeight >= Math.min((bottom - top) * 0.8, viewportBottom - viewportTop)

                if (!enoughVisible || (row.entering && !cardIsLegible)) {
                    // A row can come into view as its parent moves even after the scroll stops.
                    if (row.entering && parentIsMoving) checkAgain = true
                    continue
                }
                if (row.entering && (fromAbove ? blocksAbove.has(returnBlock) : list.closest('.reveal-pending'))) {
                    continue
                }

                row.edge = null
                for (const tag of row.tags) {
                    if (row.entering) {
                        tag.style.setProperty('--tag-parent-delay', returnDelay)
                        tag.classList.replace('is-tag-stack-pending', 'is-tag-stack-opening')
                    } else {
                        tag.classList.remove('is-tag-stack-pending')
                    }
                }
            }
        }

        if (checkAgain) queueScrollCheck()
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
            if (portraitDeck) checkPortraitMotion(scroll, viewportTop, descending, returning)
            checkDownwardReveal(scroll, viewportTop, descending)
            checkReturningBlocks(scroll, viewportTop, returning)
            checkTagStacks(scroll, viewportTop, descending, returning)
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
        if ((animationName === 'open-portrait-deck' || animationName === 'reopen-portrait-deck') &&
            target.matches('.hero-portrait')) {
            portraitDeck.classList.remove('is-portrait-opening', 'is-portrait-reopening')
        } else if (animationName === 'deal-portrait-deck' && target.matches('.hero-portrait')) {
            portraitDeck.classList.remove('is-portrait-dealing')
        } else if (animationName === 'reveal-on-scroll') {
            target.classList.remove('reveal-entered')
        } else if (animationName === 'return-scroll-block' || animationName === 'return-project-card') {
            clearBlockReturn(target)
        } else if (animationName === 'unstack-tags') {
            target.classList.remove('is-tag-stack-opening')
        }
    })

    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) {
            portraitAbove = false
            portraitDealStart = window.scrollY
            portraitDeck?.classList.remove('is-portrait-opening', 'is-portrait-reopening', 'is-portrait-dealing')
            for (const block of revealBlocks) {
                block.classList.remove('reveal-pending', 'reveal-entered')
            }
            for (const { block } of returnBlocks) {
                clearBlockReturn(block)
            }
            for (const { rows } of tagStacks) {
                for (const row of rows) {
                    row.edge = null
                    row.entering = false
                    for (const tag of row.tags) {
                        tag.classList.remove('is-tag-stack-pending', 'is-tag-stack-opening')
                    }
                }
            }
        }
        queueScrollCheck()
    })

    const tagLayoutObserver = new ResizeObserver(entries => {
        const resizedLists = new Set(entries.map(({ target }) => target.closest('.tags')))
        for (const stack of tagStacks) {
            if (resizedLists.has(stack.list)) layoutTagStack(stack)
        }
        queueScrollCheck()
    })
    for (const stack of tagStacks) {
        layoutTagStack(stack)
        tagLayoutObserver.observe(stack.list)
        for (const tag of stack.list.children) tagLayoutObserver.observe(tag)
    }

    checkScrollMotion()
    window.addEventListener('scroll', queueScrollCheck, { passive: true })
    window.addEventListener('resize', () => {
        previousScroll = window.scrollY
        queueScrollCheck()
    })
}
