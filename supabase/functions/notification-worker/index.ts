import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface NotificationPayload {
  user_id: string;
  group_id?: string;
  title: string;
  message: string;
  type: "reminder" | "peer_pressure" | "streak_alert" | "group_update" | "achievement";
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log("Starting notification check...");

    // Get current time
    const now = new Date();
    const currentHour = now.getHours();

    // Calculate 7 hours ago
    const sevenHoursAgo = new Date(now.getTime() - 7 * 60 * 60 * 1000);

    // Get all users with notifications enabled who haven't completed today's tasks
    const today = now.toISOString().split("T")[0];

    // Get all active groups
    const { data: groups, error: groupsError } = await supabase
      .from("mutual_goals")
      .select("id, title, active_window_start, active_window_end")
      .eq("is_active", true)
      .eq("status", "active");

    if (groupsError) {
      console.error("Error fetching groups:", groupsError);
      throw groupsError;
    }

    console.log(`Found ${groups?.length || 0} active groups`);

    const notificationsToSend: NotificationPayload[] = [];

    for (const group of groups || []) {
      // Check if current time is within active window
      const startHour = parseInt(group.active_window_start?.split(":")[0] || "5");
      const endHour = parseInt(group.active_window_end?.split(":")[0] || "3");

      // Handle overnight windows (e.g., 5:00 to 3:00 next day)
      let isInWindow = false;
      if (endHour < startHour) {
        isInWindow = currentHour >= startHour || currentHour < endHour;
      } else {
        isInWindow = currentHour >= startHour && currentHour < endHour;
      }

      if (!isInWindow) {
        console.log(`Skipping group ${group.id} - outside active window`);
        continue;
      }

      // Get members who haven't completed today
      const { data: members, error: membersError } = await supabase
        .from("mutual_goal_members")
        .select(`
          user_id,
          profiles!inner(id, notification_enabled, last_activity_at, name)
        `)
        .eq("mutual_goal_id", group.id);

      if (membersError) {
        console.error(`Error fetching members for group ${group.id}:`, membersError);
        continue;
      }

      // Get today's completions for this group
      const { data: completions, error: completionsError } = await supabase
        .from("mutual_goal_daily_status")
        .select("user_id")
        .eq("mutual_goal_id", group.id)
        .eq("status_date", today)
        .eq("status", "completed");

      if (completionsError) {
        console.error(`Error fetching completions for group ${group.id}:`, completionsError);
        continue;
      }

      const completedUserIds = new Set((completions || []).map((c) => c.user_id));

      for (const member of members || []) {
        const profile = member.profiles as any;

        // Skip if already completed today
        if (completedUserIds.has(member.user_id)) {
          continue;
        }

        // Skip if notifications disabled
        if (!profile?.notification_enabled) {
          continue;
        }

        // Check last activity - only notify if idle for 7+ hours
        const lastActivity = profile?.last_activity_at
          ? new Date(profile.last_activity_at)
          : null;

        if (lastActivity && lastActivity > sevenHoursAgo) {
          continue;
        }

        // Add notification
        const messages = [
          `⏰ ${group.title}: You haven't completed today's tasks yet!`,
          `🔥 Don't break your streak in ${group.title}!`,
          `👀 Your group is watching. Complete your tasks in ${group.title}!`,
          `💪 No excuses! ${group.title} tasks are waiting.`,
        ];

        const randomMessage = messages[Math.floor(Math.random() * messages.length)];

        notificationsToSend.push({
          user_id: member.user_id,
          group_id: group.id,
          title: "Daily Reminder",
          message: randomMessage,
          type: "reminder",
        });
      }

      // Peer pressure notifications - when someone completes
      const recentCompletions = completions || [];
      if (recentCompletions.length > 0) {
        const incompleteMemberIds = (members || [])
          .filter((m) => !completedUserIds.has(m.user_id))
          .map((m) => m.user_id);

        if (incompleteMemberIds.length > 0 && recentCompletions.length > 0) {
          for (const memberId of incompleteMemberIds) {
            const profile = (members || []).find((m) => m.user_id === memberId)?.profiles as any;
            if (!profile?.notification_enabled) continue;

            const completedCount = recentCompletions.length;
            notificationsToSend.push({
              user_id: memberId,
              group_id: group.id,
              title: `${completedCount} friend${completedCount > 1 ? "s" : ""} completed!`,
              message: `⚡ Others in ${group.title} are already done. Don't fall behind!`,
              type: "peer_pressure",
            });
          }
        }
      }
    }

    console.log(`Sending ${notificationsToSend.length} notifications`);

    // Insert notifications
    if (notificationsToSend.length > 0) {
      // Deduplicate by user_id + group_id + type for today
      const uniqueNotifications: NotificationPayload[] = [];
      const seen = new Set<string>();

      for (const notif of notificationsToSend) {
        const key = `${notif.user_id}-${notif.group_id}-${notif.type}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniqueNotifications.push(notif);
        }
      }

      const { error: insertError } = await supabase
        .from("notifications")
        .insert(uniqueNotifications);

      if (insertError) {
        console.error("Error inserting notifications:", insertError);
        throw insertError;
      }

      console.log(`Successfully sent ${uniqueNotifications.length} unique notifications`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        sent: notificationsToSend.length,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in notification-worker:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});