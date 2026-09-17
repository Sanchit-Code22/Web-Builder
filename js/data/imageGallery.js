// ============================================================
// BuildRush — Pre-approved Image Gallery
// ============================================================
// Curated collection of high-quality images for participants.
// Using picsum.photos for reliable, beautiful placeholder images.
// Replace with your own CDN URLs for production.
// ============================================================

export const imageCategories = [
    {
        id: 'ai',
        name: 'AI & Machine Learning',
        icon: '🤖',
        images: [
            { id: 'ai-1', url: 'https://picsum.photos/seed/ai-brain/800/500', alt: 'AI Neural Network', thumb: 'https://picsum.photos/seed/ai-brain/200/130' },
            { id: 'ai-2', url: 'https://picsum.photos/seed/ai-robot/800/500', alt: 'AI Robot', thumb: 'https://picsum.photos/seed/ai-robot/200/130' },
            { id: 'ai-3', url: 'https://picsum.photos/seed/ai-data/800/500', alt: 'Data Science', thumb: 'https://picsum.photos/seed/ai-data/200/130' },
            { id: 'ai-4', url: 'https://picsum.photos/seed/ai-chip/800/500', alt: 'AI Processor', thumb: 'https://picsum.photos/seed/ai-chip/200/130' },
        ]
    },
    {
        id: 'coding',
        name: 'Coding & Development',
        icon: '💻',
        images: [
            { id: 'code-1', url: 'https://picsum.photos/seed/code-screen/800/500', alt: 'Code on Screen', thumb: 'https://picsum.photos/seed/code-screen/200/130' },
            { id: 'code-2', url: 'https://picsum.photos/seed/hackathon/800/500', alt: 'Hackathon', thumb: 'https://picsum.photos/seed/hackathon/200/130' },
            { id: 'code-3', url: 'https://picsum.photos/seed/dev-setup/800/500', alt: 'Developer Setup', thumb: 'https://picsum.photos/seed/dev-setup/200/130' },
            { id: 'code-4', url: 'https://picsum.photos/seed/programming/800/500', alt: 'Programming', thumb: 'https://picsum.photos/seed/programming/200/130' },
        ]
    },
    {
        id: 'robotics',
        name: 'Robotics',
        icon: '🦾',
        images: [
            { id: 'robot-1', url: 'https://picsum.photos/seed/robot-arm/800/500', alt: 'Robot Arm', thumb: 'https://picsum.photos/seed/robot-arm/200/130' },
            { id: 'robot-2', url: 'https://picsum.photos/seed/drone/800/500', alt: 'Drone Technology', thumb: 'https://picsum.photos/seed/drone/200/130' },
            { id: 'robot-3', url: 'https://picsum.photos/seed/mech/800/500', alt: 'Mechanical Engineering', thumb: 'https://picsum.photos/seed/mech/200/130' },
            { id: 'robot-4', url: 'https://picsum.photos/seed/automation/800/500', alt: 'Automation', thumb: 'https://picsum.photos/seed/automation/200/130' },
        ]
    },
    {
        id: 'cyber',
        name: 'Cybersecurity',
        icon: '🔒',
        images: [
            { id: 'cyber-1', url: 'https://picsum.photos/seed/security/800/500', alt: 'Digital Security', thumb: 'https://picsum.photos/seed/security/200/130' },
            { id: 'cyber-2', url: 'https://picsum.photos/seed/encryption/800/500', alt: 'Encryption', thumb: 'https://picsum.photos/seed/encryption/200/130' },
            { id: 'cyber-3', url: 'https://picsum.photos/seed/hacker/800/500', alt: 'Cybersecurity', thumb: 'https://picsum.photos/seed/hacker/200/130' },
            { id: 'cyber-4', url: 'https://picsum.photos/seed/firewall/800/500', alt: 'Network Security', thumb: 'https://picsum.photos/seed/firewall/200/130' },
        ]
    },
    {
        id: 'innovation',
        name: 'Innovation',
        icon: '💡',
        images: [
            { id: 'innov-1', url: 'https://picsum.photos/seed/lightbulb/800/500', alt: 'Innovation', thumb: 'https://picsum.photos/seed/lightbulb/200/130' },
            { id: 'innov-2', url: 'https://picsum.photos/seed/startup/800/500', alt: 'Startup', thumb: 'https://picsum.photos/seed/startup/200/130' },
            { id: 'innov-3', url: 'https://picsum.photos/seed/teamwork/800/500', alt: 'Team Collaboration', thumb: 'https://picsum.photos/seed/teamwork/200/130' },
            { id: 'innov-4', url: 'https://picsum.photos/seed/creative/800/500', alt: 'Creative Thinking', thumb: 'https://picsum.photos/seed/creative/200/130' },
        ]
    },
    {
        id: 'space',
        name: 'Space & Technology',
        icon: '🚀',
        images: [
            { id: 'space-1', url: 'https://picsum.photos/seed/space-tech/800/500', alt: 'Space Technology', thumb: 'https://picsum.photos/seed/space-tech/200/130' },
            { id: 'space-2', url: 'https://picsum.photos/seed/galaxy/800/500', alt: 'Galaxy', thumb: 'https://picsum.photos/seed/galaxy/200/130' },
            { id: 'space-3', url: 'https://picsum.photos/seed/satellite/800/500', alt: 'Satellite', thumb: 'https://picsum.photos/seed/satellite/200/130' },
            { id: 'space-4', url: 'https://picsum.photos/seed/cosmos/800/500', alt: 'Cosmos', thumb: 'https://picsum.photos/seed/cosmos/200/130' },
        ]
    },
    {
        id: 'events',
        name: 'Events & Conferences',
        icon: '🎪',
        images: [
            { id: 'event-1', url: 'https://picsum.photos/seed/conference/800/500', alt: 'Tech Conference', thumb: 'https://picsum.photos/seed/conference/200/130' },
            { id: 'event-2', url: 'https://picsum.photos/seed/stage/800/500', alt: 'Stage', thumb: 'https://picsum.photos/seed/stage/200/130' },
            { id: 'event-3', url: 'https://picsum.photos/seed/workshop/800/500', alt: 'Workshop', thumb: 'https://picsum.photos/seed/workshop/200/130' },
            { id: 'event-4', url: 'https://picsum.photos/seed/networking/800/500', alt: 'Networking', thumb: 'https://picsum.photos/seed/networking/200/130' },
        ]
    }
];

export const allImages = imageCategories.flatMap(cat => cat.images);

const customImageCache = new Map();

export function addCustomImage(id, dataUrl, alt = 'Uploaded Picture') {
    customImageCache.set(id, { id, url: dataUrl, thumb: dataUrl, alt });
}

export function getImageById(id) {
    if (!id) return null;
    if (customImageCache.has(id)) return customImageCache.get(id);
    const found = allImages.find(img => img.id === id);
    if (found) return found;
    if (id.startsWith('data:') || id.startsWith('http://') || id.startsWith('https://') || id.startsWith('blob:')) {
        return { id, url: id, thumb: id, alt: 'Custom Picture' };
    }
    return { id, url: id, thumb: id, alt: 'Custom Picture' };
}

export function getImagesByCategory(categoryId) {
    const cat = imageCategories.find(c => c.id === categoryId);
    return cat ? cat.images : [];
}

export default imageCategories;
