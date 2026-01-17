export interface SubCategory {
    label: string;
    subItems: string[];
}

export interface Category {
    id: string;
    label: string;
    icon: string;
    subCategories?: SubCategory[];
}

export const CATEGORIES: Category[] = [
    {
        id: "housing", label: "Real Estate", icon: "🏠", subCategories: [
            { label: "Apartments & Condos", subItems: [] },
            { label: "Basements", subItems: [] },
            { label: "Rooms for Rent", subItems: [] },
            { label: "Houses for Sale", subItems: [] },
            { label: "Commercial", subItems: [] }
        ]
    },
    {
        id: "jobs", label: "Jobs", icon: "💼", subCategories: [
            { label: "Full Time", subItems: [] },
            { label: "Part Time", subItems: [] },
            { label: "Freelance", subItems: [] },
            { label: "IT & Tech", subItems: [] }
        ]
    },
    {
        id: "buysell",
        label: "Buy & Sell",
        icon: "🏷️",
        subCategories: [
            { label: "Arts & Collectibles", subItems: ["Antiques", "Paintings & Prints", "Coins & Paper Money", "Stamps", "Sports Memorabilia", "Vintage Items"] },
            { label: "Clothing", subItems: ["Men's", "Women's", "Kids & Baby", "Indian Ethnic Wear (Saris, Lehengas, Kurtas)", "Wedding Wear", "Winter Wear"] },
            { label: "Furniture", subItems: ["Beds & Mattresses", "Coffee Tables", "Desks", "Dining Tables & Chairs", "Sofas & Couches", "Wardrobes & Cabinets"] },
            { label: "Home - Indoor", subItems: ["Decor & Accents", "Lighting", "Rugs & Carpets", "Mirrors", "Bedding & Linens", "Curtains & Blinds"] },
            { label: "Home - Outdoor", subItems: ["Patio Furniture", "BBQ & Grills", "Lawn Mowers", "Snow Blowers", "Garden Decor", "Plants & Seeds"] },
            { label: "Home Appliances", subItems: ["Fridges & Freezers", "Washers & Dryers", "Dishwashers", "Microwaves", "Indian Kitchen (Wet Grinders, Mixers)"] },
            { label: "Home Renovation", subItems: ["Flooring", "Kitchen Cabinets", "Bathroom Fixtures", "Windows & Doors", "Paint & Supplies"] },
            { label: "Electronics", subItems: ["Headphones", "Smart Home Tech", "Speakers & Home Theater", "Batteries & Power", "GPS & Navigation"] },
            { label: "Computers", subItems: ["Laptops", "Desktops", "Apple/Macs", "Monitors", "Servers"] },
            { label: "Computer Accessories", subItems: ["Keyboards & Mice", "Printers & Scanners", "Components (RAM, GPU)", "Cables & Adapters", "Laptop Bags"] },
            { label: "Phones", subItems: ["iPhones", "Android Phones", "Smart Watches", "Cases & Screen Protectors", "Chargers & Cables"] },
            { label: "TVs & Video", subItems: ["Smart TVs", "Projectors", "Streaming Devices (Roku, FireStick)", "DVD/Blu-ray Players"] },
            { label: "Audio", subItems: ["Bluetooth Speakers", "Home Theater Systems", "Receivers & Amplifiers", "iPods & MP3 Players"] },
            { label: "Video Games", subItems: ["PlayStation", "Xbox", "Nintendo", "PC Games", "Retro Gaming", "VR Headsets"] },
            { label: "Cameras & Camcorders", subItems: ["DSLRs", "Mirrorless", "Action Cams (Gopro)", "Lenses", "Tripods & Lighting"] },
            { label: "Toys & Games", subItems: ["Action Figures", "Board Games", "Dolls", "LEGO & Building Sets", "Remote Control Toys"] },
            { label: "Baby Items", subItems: ["Strollers", "High Chairs", "Cribs & Bassinets", "Diapering", "Toys (0-24 months)"] },
            { label: "Books", subItems: ["Fiction", "Non-Fiction", "Textbooks", "Children's Books", "Telugu Literature & Magazines"] },
            { label: "CDs, DVDs & Blu-ray", subItems: ["Movies", "Music Albums", "Documentary", "Telugu Movie Collections"] },
            { label: "Jewellery & Watches", subItems: ["Watches", "Bracelets", "Necklaces", "Rings", "Traditional Indian Gold/Temple Jewellery"] },
            { label: "Health & Special Needs", subItems: ["Vitamins & Supplements", "Fitness Equipment", "Mobility Aids (Wheelchairs)", "Yoga Gear"] },
            { label: "Sporting Goods", subItems: ["Hockey", "Soccer", "Basketball", "Cricket Gear", "Golf", "Camping & Hiking"] },
            { label: "Bikes", subItems: ["Road Bikes", "Mountain Bikes", "Electric Bikes", "Kids' Bikes", "Bike Parts & Accessories"] },
            { label: "Musical Instruments", subItems: ["Guitars", "Pianos & Keyboards", "Drums", "Harmonium & Tabla", "Violins"] },
            { label: "Hobbies & Crafts", subItems: ["Sewing & Knitting", "Model Building", "Scrapbooking", "Painting Supplies"] },
            { label: "Bags & Luggage", subItems: ["Backpacks", "Suitcases", "Handbags", "Wallets", "Briefcases"] },
            { label: "Tools", subItems: ["Power Tools", "Hand Tools", "Ladders", "Tool Boxes", "Generators"] },
            { label: "Business & Industrial", subItems: ["Office Furniture", "Restaurant Equipment", "Heavy Machinery", "Retail Displays"] },
            { label: "Free Stuff", subItems: ["Furniture", "Clothing", "Household Items", "Moving Boxes"] },
            { label: "Garage Sales", subItems: ["Community Sales", "Estate Sales", "Moving Sales"] },
            { label: "Tickets", subItems: ["Concerts", "Sports", "Community Events/Telugu Movie Premieres"] },
            { label: "Other", subItems: ["Miscellaneous Items", "Rare Finds"] }
        ]
    },
    {
        id: "services", label: "Services", icon: "🛠️", subCategories: [
            { label: "Plumbing", subItems: [] },
            { label: "Electrical", subItems: [] },
            { label: "Cleaning", subItems: [] },
            { label: "Tutoring", subItems: [] }
        ]
    },
    {
        id: "community", label: "Community", icon: "👥", subCategories: [
            { label: "Volunteers", subItems: [] },
            { label: "Classes", subItems: [] }
        ]
    },
    {
        id: "events", label: "Events", icon: "📅", subCategories: [
            { label: "Concerts", subItems: [] },
            { label: "Festivals", subItems: [] }
        ]
    },
];

export function findCategoryPath(query: string) {
    if (!query) return null;
    const q = query.toLowerCase();

    for (const cat of CATEGORIES) {
        // Match main category
        if (cat.label.toLowerCase() === q || cat.id === q) {
            return { category: cat };
        }

        if (cat.subCategories) {
            for (const sub of cat.subCategories) {
                // Match subcategory
                if (sub.label.toLowerCase() === q) {
                    return { category: cat, subCategory: sub };
                }

                // Match sub-item
                if (sub.subItems.some(item => item.toLowerCase() === q)) {
                    return { category: cat, subCategory: sub, subItem: q };
                }
            }
        }
    }
    return null;
}
