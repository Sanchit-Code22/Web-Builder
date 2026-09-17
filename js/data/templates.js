// ============================================================
// BuildRush — Template Definitions
// ============================================================
// Each template provides a complete starting project state.
// Templates differ in section order, default content, layout 
// choices, card styles, and assigned theme.
// ============================================================

import { createDefaultSections } from './defaultSections.js';

export const templates = {
    modern: {
        id: 'modern',
        name: 'Modern',
        description: 'Clean, professional layout with balanced spacing',
        theme: 'ocean',
        typography: 'modern',
        preview: {
            gradient: 'linear-gradient(135deg, #0077cc, #00bcd4)',
            accent: '#0077cc'
        },
        sections: ['hero', 'about', 'events', 'schedule', 'gallery', 'contact', 'footer'],
        defaults: {
            hero: {
                layout: 'centered',
                title: 'TECHNOVA 2026',
                tagline: 'Where Innovation Meets Imagination',
                ctaText: 'Register Now',
                backgroundImage: 'space-1',
                overlayOpacity: 0.7
            },
            about: {
                text: 'TECHNOVA 2026 is the ultimate technology festival bringing together the brightest minds in computer science, engineering, and innovation. Join us for three days of cutting-edge workshops, thrilling competitions, inspiring talks, and unforgettable networking opportunities. Whether you\'re a coding prodigy, a robotics enthusiast, or a creative designer — there\'s something here for you.',
                alignment: 'center'
            },
            events: {
                title: 'Featured Events',
                cardStyle: 'standard',
                cards: [
                    { icon: '💻', title: 'Code Sprint', description: 'A 3-hour competitive programming challenge testing algorithmic thinking and speed.' },
                    { icon: '🤖', title: 'RoboWars', description: 'Design and battle autonomous robots in an arena-style elimination tournament.' },
                    { icon: '🎨', title: 'UI/UX Designathon', description: 'Create stunning user interfaces for real-world problems in this design marathon.' },
                    { icon: '🔐', title: 'Capture The Flag', description: 'Test your cybersecurity skills in this thrilling hacking competition.' },
                    { icon: '💡', title: 'Startup Pitch', description: 'Present your innovative startup idea to a panel of industry judges.' },
                    { icon: '🧠', title: 'AI Challenge', description: 'Build and train ML models to solve complex real-world datasets.' }
                ]
            },
            schedule: {
                title: 'Event Schedule',
                entries: [
                    { time: '9:00 AM', event: 'Registration & Welcome Kit', venue: 'Main Lobby' },
                    { time: '10:00 AM', event: 'Opening Ceremony & Keynote', venue: 'Main Auditorium' },
                    { time: '11:30 AM', event: 'Code Sprint Begins', venue: 'Lab Complex A' },
                    { time: '12:00 PM', event: 'RoboWars Qualifier', venue: 'Arena Hall' },
                    { time: '1:00 PM', event: 'Lunch Break & Networking', venue: 'Central Courtyard' },
                    { time: '2:00 PM', event: 'Workshop: Intro to AI/ML', venue: 'Seminar Hall B' },
                    { time: '4:00 PM', event: 'Startup Pitch Finals', venue: 'Main Auditorium' },
                    { time: '6:00 PM', event: 'Closing Ceremony & Awards', venue: 'Main Auditorium' }
                ]
            },
            gallery: {
                title: 'Festival Gallery',
                images: ['ai-1', 'code-1', 'robot-1', 'cyber-1', 'innov-1', 'space-1']
            },
            contact: {
                title: 'Get In Touch',
                email: 'technova@college.edu',
                venue: 'Engineering Block, Main Campus',
                social: '@technova2026'
            },
            footer: {
                festivalName: 'TECHNOVA 2026',
                email: 'technova@college.edu',
                copyright: '© 2026 TECHNOVA. All rights reserved.'
            }
        }
    },
    futuristic: {
        id: 'futuristic',
        name: 'Futuristic',
        description: 'Bold, high-tech design with dramatic visuals',
        theme: 'midnight',
        typography: 'futuristic',
        preview: {
            gradient: 'linear-gradient(135deg, #6c63ff, #f5a623)',
            accent: '#6c63ff'
        },
        sections: ['hero', 'about', 'events', 'schedule', 'gallery', 'contact', 'footer'],
        defaults: {
            hero: {
                layout: 'split',
                title: 'TECHNOVA 2026',
                tagline: 'The Future is Now. Build It.',
                ctaText: 'Join the Revolution',
                backgroundImage: 'ai-2',
                overlayOpacity: 0.6
            },
            about: {
                text: 'Step into the future of technology at TECHNOVA 2026. This isn\'t just another tech fest — it\'s a launchpad for the next generation of innovators. With cutting-edge competitions, hands-on workshops with industry leaders, and a startup ecosystem that connects ideas with investors, TECHNOVA transforms students into creators.',
                alignment: 'left'
            },
            events: {
                title: 'Challenges & Competitions',
                cardStyle: 'glass',
                cards: [
                    { icon: '⚡', title: 'Quantum Hack', description: 'Push the boundaries of computing in this quantum-themed hackathon experience.' },
                    { icon: '🌐', title: 'Web3 Summit', description: 'Explore blockchain, decentralized apps, and the future of the internet.' },
                    { icon: '🤖', title: 'Neural Networks Arena', description: 'Compete to build the most accurate deep learning model in real time.' },
                    { icon: '🎮', title: 'Game Dev Jam', description: 'Create an original game from scratch in this intense 6-hour game jam.' },
                    { icon: '🛡️', title: 'Cyber Defense', description: 'Protect your systems from live attacks in this defensive cybersecurity challenge.' },
                    { icon: '🚀', title: 'Space Tech Lab', description: 'Design solutions for real space exploration challenges from partner agencies.' }
                ]
            },
            schedule: {
                title: 'Mission Timeline',
                entries: [
                    { time: '8:30 AM', event: 'Gates Open & Badge Collection', venue: 'Entry Gate' },
                    { time: '9:30 AM', event: 'Keynote: Future of AI', venue: 'Grand Arena' },
                    { time: '11:00 AM', event: 'Quantum Hack & Web3 Summit Launch', venue: 'Tech Halls A & B' },
                    { time: '12:30 PM', event: 'Neural Networks Arena Starts', venue: 'AI Lab' },
                    { time: '1:30 PM', event: 'Power Lunch & Tech Expo', venue: 'Innovation Square' },
                    { time: '3:00 PM', event: 'Game Dev Jam Kickoff', venue: 'Creative Studio' },
                    { time: '5:00 PM', event: 'Demo Showcase', venue: 'Grand Arena' },
                    { time: '7:00 PM', event: 'Awards & After-Party', venue: 'Grand Arena' }
                ]
            },
            gallery: {
                title: 'Innovation Gallery',
                images: ['ai-2', 'code-2', 'robot-2', 'cyber-2', 'innov-2', 'space-2']
            },
            contact: {
                title: 'Mission Control',
                email: 'hello@technova2026.tech',
                venue: 'Innovation Hub, Technology Campus',
                social: '@technova_future'
            },
            footer: {
                festivalName: 'TECHNOVA 2026',
                email: 'hello@technova2026.tech',
                copyright: '© 2026 TECHNOVA FUTURE. All rights reserved.'
            }
        }
    },
    neon: {
        id: 'neon',
        name: 'Neon',
        description: 'Vibrant, energetic with glowing accents',
        theme: 'neon',
        typography: 'bold',
        preview: {
            gradient: 'linear-gradient(135deg, #bf00ff, #ff0080)',
            accent: '#bf00ff'
        },
        sections: ['hero', 'events', 'about', 'schedule', 'gallery', 'contact', 'footer'],
        defaults: {
            hero: {
                layout: 'centered',
                title: 'TECHNOVA 2026',
                tagline: 'Light Up Your Tech Spirit 🔥',
                ctaText: 'Enter the Arena',
                backgroundImage: 'event-2',
                overlayOpacity: 0.75
            },
            about: {
                text: 'Get ready for the most electrifying tech festival of the year! TECHNOVA 2026 brings together coders, hackers, designers, and dreamers for an explosion of creativity and competition. Three days. Dozens of events. Infinite possibilities. Don\'t just watch the future — be the future.',
                alignment: 'center'
            },
            events: {
                title: '🔥 Battle Events',
                cardStyle: 'rounded',
                cards: [
                    { icon: '⚔️', title: 'Code Clash', description: 'Head-to-head coding duels with live audience voting and commentary.' },
                    { icon: '🎭', title: 'Design Duel', description: 'Two designers. One brief. Who creates the better UI in 60 minutes?' },
                    { icon: '🏗️', title: 'Build Wars', description: 'Teams race to build a functional web app from scratch in 4 hours.' },
                    { icon: '🎯', title: 'Bug Bounty Blitz', description: 'Find the most bugs in a deliberately broken application to win.' },
                    { icon: '🎙️', title: 'Tech Talk Showdown', description: 'Present a complex tech topic in 5 minutes — clarity wins.' },
                    { icon: '🔮', title: 'Future Vision', description: 'Pitch the most innovative tech solution for the next decade.' }
                ]
            },
            schedule: {
                title: '⚡ Showtime',
                entries: [
                    { time: '9:00 AM', event: 'Doors Open & Energy Boost', venue: 'Main Gate' },
                    { time: '10:00 AM', event: 'Opening Show', venue: 'Neon Arena' },
                    { time: '11:00 AM', event: 'Code Clash Round 1', venue: 'Battle Stage' },
                    { time: '12:00 PM', event: 'Design Duel Live', venue: 'Creative Zone' },
                    { time: '1:00 PM', event: 'Food & Chill Zone', venue: 'Courtyard' },
                    { time: '2:30 PM', event: 'Build Wars Kickoff', venue: 'War Room' },
                    { time: '5:00 PM', event: 'Tech Talk Showdown', venue: 'Neon Arena' },
                    { time: '7:00 PM', event: 'Grand Finale & Party', venue: 'Neon Arena' }
                ]
            },
            gallery: {
                title: '✨ Vibe Check',
                images: ['event-1', 'event-2', 'code-3', 'innov-3', 'space-3', 'ai-3']
            },
            contact: {
                title: 'Hit Us Up',
                email: 'neon@technova.live',
                venue: 'The Neon Arena, Downtown Campus',
                social: '@technova_neon'
            },
            footer: {
                festivalName: 'TECHNOVA 2026',
                email: 'neon@technova.live',
                copyright: '© 2026 TECHNOVA NEON. All rights reserved.'
            }
        }
    },
    minimal: {
        id: 'minimal',
        name: 'Minimal',
        description: 'Elegant, understated with sophisticated simplicity',
        theme: 'cyber',
        typography: 'elegant',
        preview: {
            gradient: 'linear-gradient(135deg, #00ff88, #00ccff)',
            accent: '#00ff88'
        },
        sections: ['hero', 'about', 'events', 'schedule', 'contact', 'footer'],
        defaults: {
            hero: {
                layout: 'left',
                title: 'TECHNOVA 2026',
                tagline: 'Technology. Innovation. Excellence.',
                ctaText: 'Learn More',
                backgroundImage: 'innov-1',
                overlayOpacity: 0.8
            },
            about: {
                text: 'TECHNOVA 2026 celebrates the art and science of technology. Through carefully curated events, expert-led workshops, and meaningful competitions, we create an environment where learning meets creativity. Our mission: inspire the next generation of technologists to think differently and build boldly.',
                alignment: 'left'
            },
            events: {
                title: 'Program',
                cardStyle: 'highlight',
                cards: [
                    { icon: '📐', title: 'Systems Design', description: 'Architecture-level problem solving for distributed systems.' },
                    { icon: '📊', title: 'Data Analytics Cup', description: 'Transform raw datasets into meaningful insights and visualizations.' },
                    { icon: '🔬', title: 'Research Showcase', description: 'Present original research papers to an academic review panel.' },
                    { icon: '🛠️', title: 'Open Source Sprint', description: 'Contribute to real open-source projects with maintainer mentorship.' }
                ]
            },
            schedule: {
                title: 'Program Schedule',
                entries: [
                    { time: '9:00 AM', event: 'Welcome & Registration', venue: 'Reception Hall' },
                    { time: '10:00 AM', event: 'Opening Address', venue: 'Auditorium' },
                    { time: '11:00 AM', event: 'Systems Design Workshop', venue: 'Room 201' },
                    { time: '1:00 PM', event: 'Networking Lunch', venue: 'Dining Hall' },
                    { time: '2:00 PM', event: 'Data Analytics Cup', venue: 'Computer Lab' },
                    { time: '4:00 PM', event: 'Research Presentations', venue: 'Auditorium' },
                    { time: '5:30 PM', event: 'Closing & Awards', venue: 'Auditorium' }
                ]
            },
            contact: {
                title: 'Contact',
                email: 'info@technova.edu',
                venue: 'Academic Block, University Campus',
                social: '@technova_official'
            },
            footer: {
                festivalName: 'TECHNOVA 2026',
                email: 'info@technova.edu',
                copyright: '© 2026 TECHNOVA. All rights reserved.'
            }
        }
    },
    blank: {
        id: 'blank',
        name: 'Blank Canvas',
        description: 'Start from scratch! Add your own navbar, empty blocks, buttons and custom uploaded pictures.',
        theme: 'midnight',
        typography: 'modern',
        preview: {
            gradient: 'linear-gradient(135deg, #1e293b, #0f172a)',
            accent: '#38bdf8'
        },
        sections: ['navbar', 'hero', 'blank', 'customImage', 'buttonBlock', 'footer'],
        defaults: {
            navbar: {
                brandName: 'MY CUSTOM SITE',
                logoImage: '',
                links: [
                    { text: 'Home', url: '#hero' },
                    { text: 'Gallery', url: '#gallery' },
                    { text: 'Contact', url: '#contact' }
                ],
                ctaText: 'Custom Action',
                ctaUrl: '#',
                sticky: true
            },
            hero: {
                layout: 'centered',
                title: 'Welcome to My Website',
                tagline: 'Upload your own pictures and build your custom design',
                ctaText: 'Get Started',
                backgroundImage: 'ai-1',
                overlayOpacity: 0.5
            },
            blank: {
                title: 'Empty Content Block',
                content: 'You can write anything here or replace this block with your own custom images and buttons.',
                buttonText: 'Custom Button',
                buttonUrl: '#',
                image: '',
                padding: 'normal'
            },
            customImage: {
                title: 'Upload Your Pictures',
                image: '',
                caption: 'Your uploaded picture will appear here',
                link: '',
                aspectRatio: 'cover',
                maxHeight: 400
            },
            buttonBlock: {
                title: 'Add Buttons Anywhere',
                alignment: 'center',
                buttons: [
                    { text: 'Primary Button', url: '#', style: 'primary', icon: '⚡' },
                    { text: 'Secondary Button', url: '#', style: 'secondary', icon: '✨' }
                ]
            },
            footer: {
                festivalName: 'MY WEBSITE',
                email: 'contact@mywebsite.com',
                copyright: '© 2026. All rights reserved.'
            }
        }
    }
};

export const templateList = Object.values(templates);

export function getTemplate(id) {
    return templates[id] || templates.modern;
}

export default templates;
