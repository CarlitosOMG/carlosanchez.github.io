const languageSelect = document.getElementById('language')
const defaultLanguage = document.documentElement.lang
const pageDescription = document.querySelector('meta[name="description"]')
const spanishDescription = pageDescription.content
const resumeLink = document.getElementById('resume-link')
const spanishResumeUrl = resumeLink.href

const english = {
    metaDescription: 'Portfolio of Carlos Sánchez, a full-stack software developer.',
    skip: 'Skip to content',
    about: 'About',
    experience: 'Experience',
    projects: 'Projects',
    skills: 'Skills',
    language: 'Language',
    navContact: 'Resume & contact',
    heroRole: 'Full-stack software developer',
    heroDescription:
        'I build web applications end to end. I focus on backend development, turning business rules into features that support the day-to-day operations of businesses and organizations.',
    viewExperience: 'View experience',
    viewProjects: 'View projects',
    aboutDescription:
        'I like to understand how a business works before deciding what to build. I focus on backend development, where I design and integrate APIs, implement business rules, optimize SQL queries, and handle concurrent requests. I’ve also built web interfaces and served as technical lead for a four-person team.',
    education: 'Education',
    degree: 'Computer Systems Engineering',
    educationPeriod: 'August 2019 – August 2024',
    itsoehRole: 'Backend developer',
    itsoehPeriod: 'September 2026 – Present',
    itsoehDescription:
        'I develop the backend for the Social Service and Professional Residency system (SSyRP). My work covers managing student case files at each stage, supporting document review, verifying payments before certificates are issued, and enabling ZIP downloads for completed cases.',
    viewSsyrp: 'View the SSyRP case study',
    quirozRole: 'Freelance full-stack developer',
    quirozPeriod: 'April 2025 – Present',
    quirozDescription:
        'I led a four-person development team that built a requisition platform. I coordinated tasks and architectural decisions and contributed to the business logic, user interfaces, and database integration.',
    viewRequisitions: 'View the requisition platform',
    turingRole: 'Full-stack development intern',
    turingPeriod: 'August 2024 – February 2025',
    turingDescription:
        'I developed and maintained web applications with JavaScript and TypeScript. I helped design and integrate REST APIs, build interfaces, and optimize queries in SQL Server and Snowflake.',
    featuredProjects: 'Featured projects',
    ssyrpTitle: 'SSyRP · Student case management',
    ssyrpDescription:
        'An ITSOEH system for managing Social Service and Professional Residency. I build the backend that supports staff as they review submissions and issue certificates.',
    ssyrpConcurrency:
        'I worked on handling concurrent requests when allocating spots in Social Service and Professional Residency programs. If two students request the last available spot in a program at the same time, the system assigns it to just one of them.',
    ssyrpWorkflow: 'From submission to certificate',
    ssyrpReviewTitle: 'Document review',
    ssyrpReview: 'Students submit documents at each stage for staff to review.',
    ssyrpPaymentTitle: 'Payment verification',
    ssyrpPayment: 'The backend verifies the linked payment reference before staff can upload the certificate.',
    ssyrpExportTitle: 'Completion and download',
    ssyrpExport: 'Staff can download all the documents in a completed case as a ZIP file.',
    requisitionsTitle: 'Business requisition platform',
    requisitionsDescription:
        'An application for creating, tracking, and managing requisitions. I built interface components with Blazor WebAssembly and business logic in .NET. I also coordinated how the team’s work came together.',
    usersApiTitle: 'API for users and products',
    usersApiDescription:
        'A REST service built with Express and MongoDB. It uses JWT authentication and role-based permissions to control who can view, create, edit, or delete products.',
    searchApiTitle: 'PC component search API',
    searchApiDescription:
        'A REST service built with TypeScript and Express. It supports keyword searches and catalog filters for category, availability, price, and rating.',
    viewRepository: 'View repository',
    languages: 'Languages',
    restApis: 'REST APIs',
    data: 'Data',
    contactTitle: 'Let’s talk',
    contactDescription:
        'Have a project in mind, an opportunity to share, or a question about my work? Get in touch.',
    location: 'Hidalgo, Mexico',
    viewResume: 'View résumé',
    resumeUrl: 'https://drive.google.com/file/d/1iVEpbWXGi35yM5oigMtkBSI51pJdd9NC/view?usp=sharing',
    emailMe: 'Email me',
    copyright: '© 2026 Carlos Isaac Sánchez Calva. All rights reserved.',
    backToTop: 'Back to top'
}

const localizedElements = [...document.querySelectorAll('[data-i18n]')].map((element) => ({
    element,
    spanish: element.textContent.trim(),
    translation: english[element.dataset.i18n]
}))

function translatePage() {
    const isEnglish = languageSelect.value === 'en'
    const language = isEnglish ? 'en' : defaultLanguage

    for (const { element, spanish, translation } of localizedElements) {
        element.textContent = isEnglish ? translation ?? spanish : spanish
    }

    pageDescription.content = isEnglish ? english.metaDescription : spanishDescription
    document.documentElement.lang = language
    resumeLink.href = isEnglish ? english.resumeUrl : spanishResumeUrl
    resumeLink.hreflang = language
}

languageSelect.value = defaultLanguage
languageSelect.addEventListener('change', translatePage)
translatePage()
