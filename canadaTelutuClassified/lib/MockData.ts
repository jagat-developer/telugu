export interface Listing {
    id: string;
    image: string;
    price: string;
    time: string;
    title: string;
    description?: string | null;
    location: string;
    province_code?: string;
    address?: string | null;
    category: string;
    badge?: "FEATURED" | "URGENT";
    actionType?: "Contact Seller" | "Apply Now" | "View Details";
    user_id?: string;
    phone?: string;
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

export const initialListings: Listing[] = [];

export interface ChatMessage {
    id: string;
    sender: string;
    message: string;
    time: string;
    avatar?: string;
    unreadCount?: number;
}

export const initialMessages: ChatMessage[] = [];

export interface Order {
    id: string;
    item: string;
    price: string;
    date: string;
    status: "Delivered" | "Pending" | "Cancelled" | "Shipped";
    image: string;
}

export const initialOrders: Order[] = [];
