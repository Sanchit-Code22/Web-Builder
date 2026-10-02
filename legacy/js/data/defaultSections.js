// ============================================================
// BuildRush — Default Section Factory
// ============================================================
// Creates section data objects with default content.
// Each section has a type, unique id, and customizable properties.
// ============================================================

let sectionIdCounter = 0;

export function generateSectionId() {
    return `section-${Date.now()}-${++sectionIdCounter}`;
}

export function createSection(type, overrides = {}) {
    const id = generateSectionId();
    const defaults = sectionDefaults[type];
    if (!defaults) return null;
    return { id, type, ...defaults, ...overrides };
}

export const sectionDefaults = {
    hero: {
        type: 'hero',
        layout: 'centered',
        title: 'TECHNOVA 2026',
        tagline: 'Where Innovation Meets Imagination',
        ctaText: 'Register Now',
        backgroundImage: 'space-1',
        overlayOpacity: 0.7
    },
    about: {
        type: 'about',
        title: 'About the Festival',
        text: 'Welcome to TECHNOVA 2026, the ultimate technology festival for students and innovators. Join us for an incredible experience of competitions, workshops, and networking.',
        alignment: 'center'
    },
    events: {
        type: 'events',
        title: 'Featured Events',
        cardStyle: 'standard',
        cards: [
            { icon: '💻', title: 'Hackathon', description: 'Build innovative solutions in this 24-hour coding marathon.' },
            { icon: '🤖', title: 'Robotics Challenge', description: 'Design and program robots to complete challenging tasks.' },
            { icon: '🎨', title: 'Design Sprint', description: 'Create beautiful user interfaces under time pressure.' }
        ]
    },
    schedule: {
        type: 'schedule',
        title: 'Event Schedule',
        entries: [
            { time: '10:00 AM', event: 'Opening Ceremony', venue: 'Main Auditorium' },
            { time: '11:00 AM', event: 'Competitions Begin', venue: 'Various Venues' },
            { time: '1:00 PM', event: 'Lunch Break', venue: 'Food Court' },
            { time: '2:00 PM', event: 'Workshops', venue: 'Seminar Halls' },
            { time: '5:00 PM', event: 'Closing Ceremony', venue: 'Main Auditorium' }
        ]
    },
    gallery: {
        type: 'gallery',
        title: 'Festival Gallery',
        images: ['ai-1', 'code-1', 'robot-1', 'cyber-1', 'innov-1', 'space-1']
    },
    contact: {
        type: 'contact',
        title: 'Get In Touch',
        email: 'technova@college.edu',
        venue: 'Engineering Block, Main Campus',
        social: '@technova2026'
    },
    footer: {
        type: 'footer',
        festivalName: 'TECHNOVA 2026',
        email: 'technova@college.edu',
        copyright: '© 2026 TECHNOVA. All rights reserved.'
    },
    navbar: {
        type: 'navbar',
        brandName: 'MY WEBSITE',
        logoImage: '',
        links: [
            { text: 'Home', url: '#hero' },
            { text: 'About', url: '#about' },
            { text: 'Events', url: '#events' },
            { text: 'Contact', url: '#contact' }
        ],
        ctaText: 'Register',
        ctaUrl: '#register',
        sticky: true
    },
    buttonBlock: {
        type: 'buttonBlock',
        title: 'Quick Actions',
        alignment: 'center',
        buttons: [
            { text: 'Explore Now', url: '#', style: 'primary', icon: '🚀' },
            { text: 'Learn More', url: '#', style: 'secondary', icon: 'ℹ️' }
        ]
    },
    customImage: {
        type: 'customImage',
        title: 'Custom Picture',
        image: '',
        caption: 'Add your custom picture caption here',
        link: '',
        aspectRatio: 'cover',
        maxHeight: 400
    },
    blank: {
        type: 'blank',
        title: 'Custom Block',
        content: 'Write your custom text or HTML here...',
        buttonText: '',
        buttonUrl: '#',
        image: '',
        padding: 'normal'
    }
};

export const sectionTypes = [
    { type: 'navbar', name: 'Navbar Header', icon: '🧩', description: 'Top navigation bar with logo and CTA' },
    { type: 'hero', name: 'Hero Section', icon: '🏠', description: 'Main banner with title and CTA' },
    { type: 'about', name: 'About Section', icon: '📝', description: 'Festival description text' },
    { type: 'events', name: 'Events Section', icon: '🎪', description: 'Event cards grid' },
    { type: 'schedule', name: 'Schedule Section', icon: '📅', description: 'Event timetable' },
    { type: 'gallery', name: 'Gallery Section', icon: '🖼️', description: 'Image gallery grid' },
    { type: 'customImage', name: 'Upload Picture', icon: '📸', description: 'Upload your own pictures' },
    { type: 'buttonBlock', name: 'Buttons Bar', icon: '🔘', description: 'Add custom action buttons' },
    { type: 'blank', name: 'Empty Block', icon: '⬜', description: 'Blank canvas block for custom text & images' },
    { type: 'contact', name: 'Contact Section', icon: '📬', description: 'Contact information' },
    { type: 'footer', name: 'Footer Section', icon: '🔻', description: 'Page footer' },
];

export function createDefaultSections(sectionOrder, templateDefaults) {
    return sectionOrder.map(type => {
        const defaults = templateDefaults[type] || {};
        return createSection(type, defaults);
    });
}

export default { createSection, createDefaultSections, sectionTypes, sectionDefaults };
