<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Notification;

class NotificationController extends Controller
{
    /**
     * Get all notifications for the authenticated seller.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        // Fetch notifications for the user ordered by newest first
        $notifications = Notification::where('user_id', $user->id)
            ->latest()
            ->get(['id', 'type', 'title', 'message', 'read', 'created_at']);

        // Format created_at to human-readable format (e.g., "10 mins ago")
        $formattedNotifications = $notifications->map(function ($item) {
            return [
                'id'         => $item->id,
                'type'       => $item->type,
                'title'      => $item->title,
                'message'    => $item->message,
                'read'       => (bool) $item->read,
                'created_at' => $item->created_at ? $item->created_at->diffForHumans() : 'Just now',
            ];
        });

        return response()->json($formattedNotifications);
    }

    /**
     * Mark a single notification as read.
     */
    public function markAsRead(Request $request, $id)
    {
        $user = $request->user();

        $notification = Notification::where('user_id', $user->id)
            ->where('id', $id)
            ->firstOrFail();

        $notification->update(['read' => true]);

        return response()->json([
            'message' => 'Notification marked as read.',
            'notification' => $notification
        ]);
    }

    /**
     * Mark all notifications as read for the authenticated seller.
     */
    public function markAllAsRead(Request $request)
    {
        $user = $request->user();

        Notification::where('user_id', $user->id)
            ->where('read', false)
            ->update(['read' => true]);

        return response()->json([
            'message' => 'All notifications marked as read.'
        ]);
    }
}
