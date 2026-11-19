import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Star, Heart, Send, Flag, Plus, Sparkles } from "lucide-react";
import { api } from "../../services/api.js";
import { useAuthStore } from "../../stores/authStore.js";
import { GoldButton } from "../../components/common/GoldButton.js";

export const CommunityPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user, openAuthModal } = useAuthStore();
  const [activeTab, setActiveTab] = useState<"feed" | "reviews">("feed");
  const [postContent, setPostContent] = useState("");
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewContent, setReviewContent] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [targetTitle, setTargetTitle] = useState("Aura of Gold");
  const [targetId, setTargetId] = useState("trk-001");

  const { data: feed } = useQuery({
    queryKey: ["communityFeed"],
    queryFn: () => api.getCommunityFeed(),
  });

  const { data: reviews } = useQuery({
    queryKey: ["reviews"],
    queryFn: () => api.getReviews(),
  });

  const createPostMutation = useMutation({
    mutationFn: (content: string) => api.createPost(content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["communityFeed"] });
      setPostContent("");
    },
  });

  const createReviewMutation = useMutation({
    mutationFn: (data: any) => api.createReview(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      setIsReviewModalOpen(false);
      setReviewTitle("");
      setReviewContent("");
    },
  });

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal("login");
      return;
    }
    if (postContent.trim()) {
      createPostMutation.mutate(postContent.trim());
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal("login");
      return;
    }
    createReviewMutation.mutate({
      targetType: "track",
      targetId,
      targetTitle,
      rating: reviewRating,
      title: reviewTitle,
      content: reviewContent,
    });
  };

  return (
    <div className="space-y-8 pb-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-extrabold text-gold-champagne">
            Community & Editorial Feed
          </h1>
          <p className="text-xs text-sonora-muted mt-1">
            Exchange reflections, read in-depth album critiques, and discover curator perspectives.
          </p>
        </div>

        {activeTab === "reviews" && (
          <GoldButton size="sm" onClick={() => (user ? setIsReviewModalOpen(true) : openAuthModal("login"))} className="gap-2">
            <Plus className="w-4 h-4" />
            Write Review
          </GoldButton>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-gold-fracture/60 pb-3">
        <button
          onClick={() => setActiveTab("feed")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            activeTab === "feed" ? "bg-bronze text-gold-champagne border border-gold-antique/30" : "text-sonora-muted hover:text-gold-warm"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Live Discussions
        </button>

        <button
          onClick={() => setActiveTab("reviews")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            activeTab === "reviews" ? "bg-bronze text-gold-champagne border border-gold-antique/30" : "text-sonora-muted hover:text-gold-warm"
          }`}
        >
          <Star className="w-4 h-4" />
          Music Reviews
        </button>
      </div>

      {/* Discussions Feed */}
      {activeTab === "feed" && (
        <div className="space-y-6">
          {/* Post Composer */}
          <form onSubmit={handlePostSubmit} className="p-5 rounded-3xl bg-charcoal/80 border border-gold-antique/20 shadow-md">
            <textarea
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder={user ? "Share an observation or musical discovery..." : "Sign in to join the conversation..."}
              className="w-full bg-obsidian border border-gold-fracture rounded-2xl p-4 text-xs text-gold-warm focus:outline-none focus:border-gold-antique h-24"
            />
            <div className="flex items-center justify-between mt-3">
              <span className="text-[11px] text-sonora-muted">Be respectful and thoughtful.</span>
              <GoldButton type="submit" size="sm" disabled={!postContent.trim()} className="gap-2">
                <Send className="w-3.5 h-3.5" /> Post
              </GoldButton>
            </div>
          </form>

          {/* Posts List */}
          <div className="space-y-4">
            {feed?.map((post) => (
              <div key={post.id} className="p-6 rounded-3xl bg-charcoal/60 border border-gold-fracture/60 hover:border-gold-antique/30 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-bronze flex items-center justify-center text-xs font-semibold text-gold-champagne border border-gold-antique/30">
                      {post.displayName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gold-warm">{post.displayName}</h4>
                      <p className="text-[11px] text-sonora-muted font-mono">@{post.username}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => api.submitReport("post", post.id, "Inappropriate content").then(() => alert("Report received."))}
                    className="text-sonora-muted/50 hover:text-red-400 p-1"
                    title="Report"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-sm text-gold-warm/95 leading-relaxed mb-4">{post.content}</p>

                <div className="flex items-center gap-6 text-xs text-sonora-muted pt-3 border-t border-white/5">
                  <button className="flex items-center gap-1.5 hover:text-gold-champagne transition-colors">
                    <Heart className="w-4 h-4 text-gold-antique" /> {post.likeCount} Likes
                  </button>
                  <span className="flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" /> {post.commentCount} Replies
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews Tab */}
      {activeTab === "reviews" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews?.map((rev) => (
            <div key={rev.id} className="p-6 rounded-3xl bg-charcoal/70 border border-gold-antique/20 hover:border-gold-antique/40 transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono tracking-wider text-gold-antique uppercase px-2.5 py-0.5 rounded-full bg-bronze">
                  {rev.targetTitle}
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${s <= rev.rating ? "text-gold-champagne fill-gold-champagne" : "text-sonora-muted/30"}`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="font-editorial text-lg font-bold text-gold-warm mb-2">{rev.title}</h3>
              <p className="text-xs text-sonora-muted leading-relaxed line-clamp-4 mb-4">{rev.content}</p>

              <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs text-sonora-muted">
                <span>By {rev.displayName}</span>
                <span>{rev.likeCount} Found helpful</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-deep/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-charcoal border border-gold-antique/30 rounded-3xl p-6 shadow-2xl">
            <h3 className="font-editorial text-xl font-bold text-gold-champagne mb-4">Write a Music Review</h3>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gold-warm mb-1">Target Track</label>
                <select
                  value={targetId}
                  onChange={(e) => {
                    setTargetId(e.target.value);
                    setTargetTitle(e.target.options[e.target.selectedIndex].text);
                  }}
                  className="w-full bg-obsidian border border-gold-fracture rounded-xl px-4 py-2 text-xs text-gold-warm focus:outline-none focus:border-gold-antique"
                >
                  <option value="trk-001">Aura of Gold</option>
                  <option value="trk-004">Fractured Solitude</option>
                  <option value="trk-007">Midnight Reverie</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-warm mb-1">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewRating(num)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono ${
                        reviewRating === num ? "bg-gold-antique text-obsidian font-bold" : "bg-obsidian text-sonora-muted"
                      }`}
                    >
                      {num} ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-warm mb-1">Review Headline</label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g. Masterful spatial reverberation"
                  className="w-full bg-obsidian border border-gold-fracture rounded-xl px-4 py-2 text-xs text-gold-warm focus:outline-none focus:border-gold-antique"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-warm mb-1">Detailed Critique</label>
                <textarea
                  value={reviewContent}
                  onChange={(e) => setReviewContent(e.target.value)}
                  placeholder="Analyze the arrangement, emotional dynamics, and acoustic fidelity..."
                  className="w-full bg-obsidian border border-gold-fracture rounded-xl p-3 text-xs text-gold-warm focus:outline-none focus:border-gold-antique h-24"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <GoldButton variant="ghost" size="sm" type="button" onClick={() => setIsReviewModalOpen(false)}>
                  Cancel
                </GoldButton>
                <GoldButton size="sm" type="submit" disabled={!reviewTitle.trim() || !reviewContent.trim()}>
                  Publish Review
                </GoldButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

