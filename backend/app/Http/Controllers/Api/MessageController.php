<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    /**
     * Conversation list for the authenticated seller.
     */
    public function conversations(Request $request)
    {
        $sellerId = $request->user()->id;

        $conversations = Conversation::query()
            ->where('seller_id', $sellerId)
            ->with([
                'buyer:id,full_name,email',
                'product:id,name',
                'messages' => fn ($q) => $q->latest()->limit(1),
            ])
            ->orderByDesc('last_message_at')
            ->get();

        return response()->json($conversations);
    }

    /**
     * Message history for a conversation the user participates in.
     */
    public function index(Request $request, int $conversationId)
    {
        $userId = $request->user()->id;

        $conversation = $this->conversationForUser($conversationId, $userId);

        Message::where('conversation_id', $conversation->id)
            ->where('sender_id', '!=', $userId)
            ->where('read', false)
            ->update(['read' => true]);

        $messages = Message::where('conversation_id', $conversation->id)
            ->orderBy('created_at')
            ->get();

        return response()->json([
            'conversation' => $conversation->load('buyer:id,full_name'),
            'messages' => $messages,
        ]);
    }

    /**
     * Send a message into a conversation the user participates in.
     */
    public function send(Request $request)
    {
        $validated = $request->validate([
            'conversation_id' => 'required|exists:conversations,id',
            'body' => 'required|string|max:2000',
        ]);

        $userId = $request->user()->id;
        $conversation = $this->conversationForUser($validated['conversation_id'], $userId);

        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_id' => $userId,
            'body' => $validated['body'],
        ]);

        $conversation->update(['last_message_at' => now()]);

        return response()->json($message, 201);
    }

    private function conversationForUser(int $conversationId, int $userId): Conversation
    {
        return Conversation::where('id', $conversationId)
            ->where(function ($q) use ($userId) {
                $q->where('seller_id', $userId)->orWhere('buyer_id', $userId);
            })
            ->firstOrFail();
    }
}
