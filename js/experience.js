{
    const stack = document.querySelector('.experience-list')
    const entries = [...stack.querySelectorAll('.experience-toggle')].map((toggle) => ({
        toggle,
        card: toggle.closest('.experience-entry'),
        detail: document.getElementById(toggle.getAttribute('aria-controls'))
    }))
    const supportsPreview = window.matchMedia(
        '(min-width: 52rem) and (any-hover: hover) and (any-pointer: fine)'
    )
    let selected = entries[0]
    let visible = selected

    function show(entry) {
        visible = entry

        for (const item of entries) {
            const isVisible = item === visible
            item.toggle.setAttribute('aria-expanded', String(isVisible))
            item.detail.hidden = !isVisible
            item.card.classList.toggle('is-active', isVisible)
        }
    }

    for (const entry of entries) {
        entry.toggle.hidden = false
        entry.toggle.addEventListener('click', () => {
            selected = entry
            show(selected)
        })

        entry.toggle.addEventListener('pointerenter', ({ pointerType }) => {
            if (pointerType === 'mouse' && supportsPreview.matches &&
                !visible.detail.contains(document.activeElement)) {
                show(entry)
            }
        })
    }

    stack.addEventListener('pointerleave', ({ pointerType }) => {
        if (pointerType === 'mouse' && visible !== selected) {
            show(selected)
        }
    })

    // Keep a preview open if a visitor moves focus into its details.
    stack.addEventListener('focusin', (event) => {
        if (visible.detail.contains(event.target)) {
            selected = visible
        }
    })

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && visible !== selected) {
            show(selected)
        }
    })

    supportsPreview.addEventListener('change', (event) => {
        if (!event.matches && visible !== selected) {
            show(selected)
        }
    })

    stack.style.setProperty('--experience-count', entries.length)
    show(selected)
    stack.classList.add('experience-interactive')
}
