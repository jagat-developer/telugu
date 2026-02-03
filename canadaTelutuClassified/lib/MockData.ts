export interface Listing {
    id: string;
    image: string;
    price: string;
    time: string;
    title: string;
    description: string;
    location: string;
    category: string;
    badge?: "FEATURED" | "URGENT";
    actionType?: "Contact Seller" | "Apply Now" | "View Details";
    user_id?: string;
    seller?: {
        id?: string;
        name: string;
        initials: string;
        memberSince: string;
        rating: string;
        reviews: string;
        responseTime: string;
    };
}

export const initialListings: Listing[] = [
    {
        id: "r1",
        image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&q=80&w=800",
        price: "$2,400/mo",
        time: "2 days ago",
        badge: "FEATURED",
        category: "Real Estate",
        title: "Modern 2BHK Apartment for Rent in Brampton Downtown",
        description: "Spacious 2 bedroom basement apartment available immediately. Newly renovated with modern appliances...",
        location: "Brampton, ON",
        actionType: "Contact Seller",
        user_id: "u2",
        seller: {
            id: "u2",
            name: "Ravi Kumar",
            initials: "RK",
            memberSince: "Feb 2022",
            rating: "4.8",
            reviews: "12 reviews",
            responseTime: "Replies within 1 hour"
        }
    },
    {
        id: "r2",
        image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800",
        price: "$18,500",
        time: "4 hrs ago",
        badge: "URGENT",
        category: "Automobiles",
        title: "2018 Honda Civic EX - Excellent Condition",
        description: "Selling my Honda Civic. Low mileage (65k km), winter tires included. One owner, well maintained...",
        location: "Mississauga, ON",
        actionType: "Contact Seller"
    },
    {
        id: "r3",
        image: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&q=80&w=800",
        price: "Full Time",
        time: "1 day ago",
        category: "Jobs & Careers",
        title: "Administrative Assistant Required - Downtown Office",
        description: "Looking for an experienced admin assistant. Proficiency in MS Office and excellent communication skills...",
        location: "Toronto, ON",
        actionType: "Apply Now"
    },
    {
        id: "r4",
        image: "https://images.unsplash.com/photo-1581578731548-c64695cc6954?auto=format&fit=crop&q=80&w=800",
        price: "Contact",
        time: "3 days ago",
        category: "Services",
        title: "Professional Plumbing Services - 24/7 Available",
        description: "Licensed plumber available for emergency repairs, installations, and maintenance. Best rates in GTA...",
        location: "Scarborough, ON",
        actionType: "View Details"
    },
    {
        id: "r5",
        image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800",
        price: "$450",
        time: "5 days ago",
        category: "Buy/Sell",
        title: "IKEA Leather Sofa - Like New Condition",
        description: "Moving sale. Black leather sofa, barely used. Must pick up. No delivery available...",
        location: "Etobicoke, ON",
        actionType: "Contact Seller"
    },
    {
        id: "r6",
        image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=800",
        price: "$25/hr",
        time: "1 week ago",
        category: "Services",
        title: "Math & Physics Tutoring - Grade 9 to 12",
        description: "Experienced tutor offering private lessons for high school students. Online or in-person available...",
        location: "North York, ON",
        actionType: "Contact Seller"
    },
    {
        id: "u1",
        image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800",
        price: "$150",
        time: "1 hour ago",
        category: "Buy/Sell",
        title: "Used Ergonomic Office Chair",
        description: "Great condition ergonomic chair. Perfect for home office...",
        location: "Toronto, ON",
        actionType: "Contact Seller",
        user_id: "u1",
        seller: {
            id: "u1",
            name: "TEST USER",
            initials: "TU",
            memberSince: "Jan 2026",
            rating: "5.0",
            reviews: "0 reviews",
            responseTime: "Replied within 5 mins"
        }
    }
];

export interface ChatMessage {
    id: string;
    sender: string;
    message: string;
    time: string;
    avatar?: string;
    unreadCount?: number;
}

export const initialMessages: ChatMessage[] = [
    {
        id: "m1",
        sender: "John Doe",
        message: "Is the Honda Civic still available?",
        time: "10:30 AM",
        unreadCount: 2
    },
    {
        id: "m2",
        sender: "Sarah Smith",
        message: "Can we negotiate on the price of the sofa?",
        time: "Yesterday"
    },
    {
        id: "m3",
        sender: "Mike Ross",
        message: "I'm interested in the tutoring services.",
        time: "Monday"
    }
];

export interface Order {
    id: string;
    item: string;
    price: string;
    date: string;
    status: "Delivered" | "Pending" | "Cancelled" | "Shipped";
    image: string;
}

export const initialOrders: Order[] = [
    {
        id: "ord-101",
        item: "Samsung 27\" Curved Monitor",
        price: "$349.99",
        date: "Jan 12, 2026",
        status: "Delivered",
        image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&q=80&w=200"
    },
    {
        id: "ord-102",
        item: "Wireless Mechanical Keyboard",
        price: "$129.00",
        date: "Jan 15, 2026",
        status: "Shipped",
        image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&q=80&w=200"
    }
];
