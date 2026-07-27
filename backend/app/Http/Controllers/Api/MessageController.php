<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Conversation;
use App\Models\Message;

class MessageController extends Controller
{
    // Fetch active conversation list for the seller
    public function conversations(Request $request)
    {
        $sellerId = $request->user()->id;

        $conversations = Conversation::where('seller_id', $sellerId)
            ->with(['buyer:id,full_name,email', 'product:id,title,featured_image', 'messages' => function ($q) {
                $q->latest()->limit(1);
            }])
            ->orderBy('last_message_at', 'desc')
            ->get();

        return response()->json($conversations);
    }

    // Fetch message history for a specific conversation
    public function index(Request $request, $conversationId)
    {
        $userId = $request->user()->id;

        $conversation = Conversation::where('id', $conversationId)
            ->where(function ($q) use ($userId) {
                $q->where('seller_id', $userId)->orWhere('buyer_id', $userId);
            })->firstOrFail();

        // Mark incoming messages as read
        Message::where('conversation_id', $conversation->id)
            ->where('sender_id', '!=', $userId)
            ->where('read', false)
            ->update(['read' => true]);

        $messages = Message::where('conversation_id', $conversation->id)
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json([
            'conversation' => $conversation->load('buyer:id,full_name'),
            'messages'     => $messages
        ]);
    }

    // Send a message
    public function send(Request $request)
    {
        $request->validate([
            'conversation_id' => 'required|exists:conversations,id',
            'body'            => 'required|string',
        ]);

        $senderId = $request->user()->id;

        $conversation = Conversation::findOrFail($request->conversation_id);

        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_id'       => $senderId,
            'body'            => $request->body,
        ]);

        $conversation->update(['last_message_at' => now()]);

        return response()->json($message, 201);
    }
}
