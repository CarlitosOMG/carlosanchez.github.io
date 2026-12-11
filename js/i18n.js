const languageSelect = document.getElementById('language')
const defaultLanguage = document.documentElement.lang

const english = {
    skip: 'Skip to content',
    about: 'About',
    experience: 'Experience',
    projects: 'Projects',
    skills: 'Skills',
    language: 'Language',
    navContact: 'Resume & contact',
    heroRole: 'Full-stack software developer',
    heroDescription:
        'I build web applications and APIs for workflows such as business requisitions and academic records.',
    viewExperience: 'View experience',
    viewProjects: 'View projects',
    aboutDescription:
        'I like to understand how a process works before turning it into an application. I’ve worked on web interfaces, APIs, databases, and business rules. I’ve also coordinated a development team and contributed to architecture and integration decisions.',
    education: 'Education',
    degree: 'Computer Systems Engineering',
    educationPeriod: 'August 2019 – August 2024',
    itsoehRole: 'Backend developer',
    itsoehPeriod: 'September 2026 – Present',
    itsoehDescription:
        'I develop the backend for the Social Service and Professional Residency system (SSyRP). I work on managing academic records in stages, reviewing documents, verifying payments before issuing certificates, and downloading completed records as ZIP files.',
    viewSsyrp: 'View the SSyRP case study',
    quirozRole: 'Freelance full-stack developer',
    quirozPeriod: 'April 2025 – Present',
    quirozDescription:
        'I led a team of four developers in building a requisition platform. I coordinated tasks and architecture decisions and contributed to the business logic, user interfaces, and database integration.',
    viewRequisitions: 'View the requisition platform',
    turingRole: 'Full-stack development intern',
    turingPeriod: 'August 2024 – February 2025',
    turingDescription:
        'I developed and maintained web applications with JavaScript and TypeScript. I helped design and integrate REST APIs, build interfaces, and optimize queries in SQL Server and Snowflake.',
    featuredProjects: 'Featured projects',
    ssyrpTitle: 'SSyRP · Academic records management',
    ssyrpDescription:
        'An ITSOEH system for tracking Social Service and Professional Residency. I develop the backend that connects each stage of the process with the staff who review submissions and issue certificates.',
    ssyrpWorkflow: 'From submission to certificate',
    ssyrpReviewTitle: 'Document review',
    ssyrpReview: 'Students submit documents at each stage for staff to review.',
    ssyrpPaymentTitle: 'Payment verification',
    ssyrpPayment: 'The backend verifies the linked payment reference before staff can upload the certificate.',
    ssyrpExportTitle: 'Completion and download',
    ssyrpExport: 'Staff can download the documents from a completed record as a ZIP file.',
    requisitionsTitle: 'Business requisition platform',
    requisitionsDescription:
        'An application for creating, tracking, and managing requisitions. I built interface components in Blazor WebAssembly and business logic in .NET, and coordinated the integration of the team’s work.',
    usersApiTitle: 'User and product API',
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
        'If you have a project in mind, an opportunity, or would like to talk about my work, get in touch.',
    location: 'Hidalgo, Mexico',
    viewResume: 'View resume',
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
    const language = languageSelect.value === 'en' ? 'en' : defaultLanguage

    for (const { element, spanish, translation } of localizedElements) {
        element.textContent = language === 'en' ? translation ?? spanish : spanish
    }

    document.documentElement.lang = language
}

languageSelect.addEventListener('change', translatePage)
translatePage()
