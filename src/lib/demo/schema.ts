// Generated from supabase/migrations by scripts/generate-demo-schema.mjs. Do not edit.
// Only used by the local demo mode.
export type DemoColumn = { ref: string | null; def: unknown };

export const DEMO_SCHEMA: Record<string, Record<string, DemoColumn>> = {
 "profiles": {
  "id": {
   "ref": "users",
   "def": null
  },
  "display_name": {
   "ref": null,
   "def": null
  },
  "avatar_path": {
   "ref": null,
   "def": null
  },
  "birthday": {
   "ref": null,
   "def": null
  },
  "timezone": {
   "ref": null,
   "def": "Europe/Sofia"
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  },
  "updated_at": {
   "ref": null,
   "def": "$now"
  },
  "theme_preference": {
   "ref": null,
   "def": null
  },
  "notifications_enabled": {
   "ref": null,
   "def": true
  },
  "dashboard_panels": {
   "ref": null,
   "def": null
  },
  "partner_distance": {
   "ref": null,
   "def": null
  },
  "onboarding_step": {
   "ref": null,
   "def": "profile"
  },
  "gender": {
   "ref": null,
   "def": null
  },
  "partner_nickname": {
   "ref": null,
   "def": null
  },
  "locale": {
   "ref": null,
   "def": "en"
  }
 },
 "couples": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "relationship_started_on": {
   "ref": null,
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "couple_members": {
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "joined_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "invitations": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "token_hash": {
   "ref": null,
   "def": null
  },
  "expires_at": {
   "ref": null,
   "def": null
  },
  "accepted_at": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "moods": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "level": {
   "ref": null,
   "def": null
  },
  "energy": {
   "ref": null,
   "def": null
  },
  "note": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  },
  "custom_label": {
   "ref": null,
   "def": null
  },
  "custom_emoji": {
   "ref": null,
   "def": null
  }
 },
 "plans": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "details": {
   "ref": null,
   "def": null
  },
  "category": {
   "ref": null,
   "def": "other"
  },
  "due_at": {
   "ref": null,
   "def": null
  },
  "status": {
   "ref": null,
   "def": "active"
  },
  "completed_at": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  },
  "updated_at": {
   "ref": null,
   "def": "$now"
  },
  "remind_enabled": {
   "ref": null,
   "def": false
  },
  "is_surprise": {
   "ref": null,
   "def": false
  }
 },
 "memories": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "body": {
   "ref": null,
   "def": null
  },
  "happened_on": {
   "ref": null,
   "def": null
  },
  "media_path": {
   "ref": null,
   "def": null
  },
  "tags": {
   "ref": null,
   "def": []
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  },
  "updated_at": {
   "ref": null,
   "def": "$now"
  },
  "moment_type": {
   "ref": null,
   "def": "memory"
  },
  "meta": {
   "ref": null,
   "def": {}
  }
 },
 "questions": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "prompt": {
   "ref": null,
   "def": null
  },
  "category": {
   "ref": null,
   "def": "general"
  },
  "is_active": {
   "ref": null,
   "def": true
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "daily_questions": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "question_id": {
   "ref": "questions",
   "def": null
  },
  "question_date": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "answers": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "daily_question_id": {
   "ref": "daily_questions",
   "def": null
  },
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "answer": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  },
  "updated_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "events": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "starts_at": {
   "ref": null,
   "def": null
  },
  "recurrence_rule": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "messages": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "sender_id": {
   "ref": "profiles",
   "def": null
  },
  "body": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  },
  "image_path": {
   "ref": null,
   "def": null
  },
  "reply_to_id": {
   "ref": "messages",
   "def": null
  },
  "audio_path": {
   "ref": null,
   "def": null
  }
 },
 "push_subscriptions": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "endpoint": {
   "ref": null,
   "def": null
  },
  "auth": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "chat_read_state": {
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "last_read_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "chat_saved_messages": {
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "message_id": {
   "ref": "messages",
   "def": null
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "saved_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "chat_notes": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "message_id": {
   "ref": "messages",
   "def": null
  },
  "body": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  },
  "updated_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "partner_nicknames": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "author_id": {
   "ref": "profiles",
   "def": null
  },
  "target_user_id": {
   "ref": "profiles",
   "def": null
  },
  "nickname": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "moment_comments": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "memory_id": {
   "ref": "memories",
   "def": null
  },
  "author_id": {
   "ref": "profiles",
   "def": null
  },
  "body": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "movie_entries": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "added_by": {
   "ref": "profiles",
   "def": null
  },
  "tmdb_id": {
   "ref": null,
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "poster_path": {
   "ref": null,
   "def": null
  },
  "ratings": {
   "ref": null,
   "def": {}
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  },
  "status": {
   "ref": null,
   "def": "want"
  },
  "source_message_id": {
   "ref": "messages",
   "def": null
  },
  "reviews": {
   "ref": null,
   "def": {}
  },
  "watched_at": {
   "ref": null,
   "def": null
  }
 },
 "cooking_dishes": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "recipe": {
   "ref": null,
   "def": null
  },
  "media_path": {
   "ref": null,
   "def": null
  },
  "status": {
   "ref": null,
   "def": "planned"
  },
  "cooked_at": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "cooking_logs": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "dish_id": {
   "ref": "cooking_dishes",
   "def": null
  },
  "author_id": {
   "ref": "profiles",
   "def": null
  },
  "body": {
   "ref": null,
   "def": null
  },
  "media_path": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "compliments": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "author_id": {
   "ref": "profiles",
   "def": null
  },
  "target_user_id": {
   "ref": "profiles",
   "def": null
  },
  "body": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "compliment_draw_state": {
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "last_draw_at": {
   "ref": null,
   "def": null
  }
 },
 "movie_collections": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "movie_collection_items": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "collection_id": {
   "ref": "movie_collections",
   "def": null
  },
  "movie_entry_id": {
   "ref": "movie_entries",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "tmdb_id": {
   "ref": null,
   "def": null
  },
  "poster_path": {
   "ref": null,
   "def": null
  },
  "sort_order": {
   "ref": null,
   "def": 0
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "shopping_notes": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "body": {
   "ref": null,
   "def": null
  },
  "status": {
   "ref": null,
   "def": "open"
  },
  "closed_by": {
   "ref": "profiles",
   "def": null
  },
  "closed_at": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "wishlist_items": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "description": {
   "ref": null,
   "def": null
  },
  "media_path": {
   "ref": null,
   "def": null
  },
  "status": {
   "ref": null,
   "def": "open"
  },
  "fulfilled_by": {
   "ref": "profiles",
   "def": null
  },
  "fulfilled_at": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "partner_facts": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "target_user_id": {
   "ref": "profiles",
   "def": null
  },
  "author_id": {
   "ref": "profiles",
   "def": null
  },
  "trait": {
   "ref": null,
   "def": null
  },
  "description": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "couple_gallery": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "media_path": {
   "ref": null,
   "def": null
  },
  "caption": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "tier_list_challenges": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "challenger_id": {
   "ref": "profiles",
   "def": null
  },
  "target_user_id": {
   "ref": "profiles",
   "def": null
  },
  "tier_list_url": {
   "ref": null,
   "def": null
  },
  "tier_list_title": {
   "ref": null,
   "def": null
  },
  "status": {
   "ref": null,
   "def": "pending"
  },
  "result_image_path": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  },
  "completed_at": {
   "ref": null,
   "def": null
  },
  "result_url": {
   "ref": null,
   "def": null
  }
 },
 "book_entries": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "added_by": {
   "ref": "profiles",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "author": {
   "ref": null,
   "def": null
  },
  "rating": {
   "ref": null,
   "def": null
  },
  "review": {
   "ref": null,
   "def": null
  },
  "finished_on": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  },
  "status": {
   "ref": null,
   "def": "want"
  },
  "read_at": {
   "ref": null,
   "def": null
  },
  "ratings": {
   "ref": null,
   "def": {}
  },
  "reviews": {
   "ref": null,
   "def": {}
  }
 },
 "tier_list_comments": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "challenge_id": {
   "ref": "tier_list_challenges",
   "def": null
  },
  "author_id": {
   "ref": "profiles",
   "def": null
  },
  "body": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "partner_polls": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "creator_id": {
   "ref": "profiles",
   "def": null
  },
  "target_user_id": {
   "ref": "profiles",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "status": {
   "ref": null,
   "def": "pending"
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  },
  "completed_at": {
   "ref": null,
   "def": null
  },
  "score_correct": {
   "ref": null,
   "def": null
  },
  "score_total": {
   "ref": null,
   "def": null
  }
 },
 "poll_questions": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "poll_id": {
   "ref": "partner_polls",
   "def": null
  },
  "prompt": {
   "ref": null,
   "def": null
  },
  "allows_text": {
   "ref": null,
   "def": false
  },
  "sort_order": {
   "ref": null,
   "def": 0
  }
 },
 "poll_options": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "question_id": {
   "ref": "poll_questions",
   "def": null
  },
  "label": {
   "ref": null,
   "def": null
  },
  "sort_order": {
   "ref": null,
   "def": 0
  },
  "is_correct": {
   "ref": null,
   "def": false
  }
 },
 "poll_answers": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "poll_id": {
   "ref": "partner_polls",
   "def": null
  },
  "question_id": {
   "ref": "poll_questions",
   "def": null
  },
  "respondent_id": {
   "ref": "profiles",
   "def": null
  },
  "option_id": {
   "ref": "poll_options",
   "def": null
  },
  "text_answer": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "in_app_notifications": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "type": {
   "ref": null,
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "body": {
   "ref": null,
   "def": null
  },
  "link_path": {
   "ref": null,
   "def": null
  },
  "reference_id": {
   "ref": null,
   "def": null
  },
  "read_at": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "travel_plans": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "country": {
   "ref": null,
   "def": null
  },
  "description": {
   "ref": null,
   "def": null
  },
  "planned_date": {
   "ref": null,
   "def": null
  },
  "status": {
   "ref": null,
   "def": "planned"
  },
  "completed_at": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "household_chores": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "due_date": {
   "ref": null,
   "def": null
  },
  "assigned_to": {
   "ref": "profiles",
   "def": null
  },
  "status": {
   "ref": null,
   "def": "pending"
  },
  "completed_by": {
   "ref": "profiles",
   "def": null
  },
  "completed_at": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "countdown_events": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "target_date": {
   "ref": null,
   "def": null
  },
  "show_on_dashboard": {
   "ref": null,
   "def": true
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "habits": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "created_by": {
   "ref": "profiles",
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "description": {
   "ref": null,
   "def": null
  },
  "motivation": {
   "ref": null,
   "def": null
  },
  "planned_date": {
   "ref": null,
   "def": null
  },
  "status": {
   "ref": null,
   "def": "active"
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "catalog_entries": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "added_by": {
   "ref": "profiles",
   "def": null
  },
  "kind": {
   "ref": null,
   "def": null
  },
  "external_id": {
   "ref": null,
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "poster_url": {
   "ref": null,
   "def": null
  },
  "status": {
   "ref": null,
   "def": "want"
  },
  "ratings": {
   "ref": null,
   "def": {}
  },
  "reviews": {
   "ref": null,
   "def": {}
  },
  "completed_at": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "gallery_comments": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "gallery_id": {
   "ref": "couple_gallery",
   "def": null
  },
  "author_id": {
   "ref": "profiles",
   "def": null
  },
  "body": {
   "ref": null,
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "menstrual_cycles": {
  "couple_id": {
   "ref": "couples",
   "def": null
  },
  "tracked_by": {
   "ref": "profiles",
   "def": null
  },
  "last_period_start": {
   "ref": null,
   "def": null
  },
  "cycle_length_days": {
   "ref": null,
   "def": 28
  },
  "period_length_days": {
   "ref": null,
   "def": 5
  },
  "updated_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "message_likes": {
  "message_id": {
   "ref": "messages",
   "def": null
  },
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "shared_collections": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "kind": {
   "ref": null,
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "description": {
   "ref": null,
   "def": null
  },
  "author_id": {
   "ref": "profiles",
   "def": null
  },
  "view_count": {
   "ref": null,
   "def": 0
  },
  "like_count": {
   "ref": null,
   "def": 0
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "shared_collection_items": {
  "id": {
   "ref": null,
   "def": "$uuid"
  },
  "collection_id": {
   "ref": "shared_collections",
   "def": null
  },
  "external_id": {
   "ref": null,
   "def": null
  },
  "title": {
   "ref": null,
   "def": null
  },
  "poster_path": {
   "ref": null,
   "def": null
  },
  "subtitle": {
   "ref": null,
   "def": null
  },
  "sort_order": {
   "ref": null,
   "def": 0
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "shared_collection_likes": {
  "collection_id": {
   "ref": "shared_collections",
   "def": null
  },
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 },
 "app_admins": {
  "user_id": {
   "ref": "profiles",
   "def": null
  },
  "created_at": {
   "ref": null,
   "def": "$now"
  }
 }
};
