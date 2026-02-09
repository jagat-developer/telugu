import { supabase } from "@/lib/supabase";
import { Database } from "@/lib/database.types";

export type ChatRoom = Database['public']['Tables']['chat_rooms']['Row'] & {
    listing?: {
        title: string;
        images: string[] | null;
        price: number | null;
        price_type: string | null;
    } | null;
    other_party?: {
        full_name: string | null;
        avatar_url: string | null;
    } | null;
};

export type ChatMessage = Database['public']['Tables']['chat_messages']['Row'];

export async function getOrCreateChatRoom(listingId: string, buyerId: string, sellerId: string) {
    if (buyerId === sellerId) {
        throw new Error("You cannot chat with yourself");
    }

    // Try to find existing room
    const { data: existing, error: findError } = await supabase
        .from('chat_rooms')
        .select('*')
        .eq('listing_id', listingId)
        .eq('buyer_id', buyerId)
        .eq('seller_id', sellerId)
        .maybeSingle();

    if (existing) return existing;

    // Create new room
    const { data: created, error: createError } = await supabase
        .from('chat_rooms')
        .insert({
            listing_id: listingId,
            buyer_id: buyerId,
            seller_id: sellerId
        })
        .select('*')
        .single();

    if (createError) throw createError;
    return created;
}

export async function getChatRooms(userId: string): Promise<ChatRoom[]> {
    const { data, error } = await supabase
        .from('chat_rooms')
        .select(`
            *,
            listing:listings (title, images, price, price_type),
            buyer:profiles!chat_rooms_buyer_id_fkey (full_name, avatar_url),
            seller:profiles!chat_rooms_seller_id_fkey (full_name, avatar_url)
        `)
        .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
        .order('last_message_at', { ascending: false });

    if (error) throw error;

    return data.map(room => {
        const isBuyer = room.buyer_id === userId;
        return {
            ...room,
            other_party: isBuyer ? room.seller : room.buyer
        } as any;
    });
}

export async function getChatMessages(roomId: string): Promise<ChatMessage[]> {
    const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
}

export async function sendChatMessage(roomId: string, senderId: string, content: string) {
    // Insert message
    const { data: message, error: messageError } = await supabase
        .from('chat_messages')
        .insert({
            room_id: roomId,
            sender_id: senderId,
            content: content
        })
        .select('*')
        .single();

    if (messageError) throw messageError;

    // Update room's last message
    await supabase
        .from('chat_rooms')
        .update({
            last_message: content,
            last_message_at: new Date().toISOString()
        })
        .eq('id', roomId);

    return message;
}
