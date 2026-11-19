import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sparkles, Shield, Upload, FileCheck, CheckCircle2, AlertCircle } from "lucide-react";
import { api } from "../../services/api.js";
import { useAuthStore } from "../../stores/authStore.js";
import { GoldButton } from "../../components/common/GoldButton.js";

export const ArtistPortalPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user, openAuthModal } = useAuthStore();

  const [artistName, setArtistName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [website, setWebsite] = useState("");

  const [uploadTitle, setUploadTitle] = useState("");
  const [duration, setDuration] = useState("180");
  const [rightsType, setRightsType] = useState("creative_commons");
  const [acceptedRights, setAcceptedRights] = useState(false);

  const { data: artistData } = useQuery({
    queryKey: ["artistMe"],
    queryFn: () => api.getMyArtistProfile(),
    enabled: Boolean(user),
  });

  const claimMutation = useMutation({
    mutationFn: () => api.claimArtistProfile(artistName, legalName, website),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["artistMe"] });
      alert("Artist verification submitted and approved!");
    },
  });

  const uploadMutation = useMutation({
    mutationFn: () =>
      api.uploadTrack({
        title: uploadTitle,
        durationSeconds: parseInt(duration, 10),
        fileKey: `https://cdn.freesound.org/previews/612/612610_5674468-lq.mp3`,
        rightsType,
        rightsDeclarationAccepted: acceptedRights,
      }),
    onSuccess: () => {
      alert("Track uploaded with verified rights declaration!");
      setUploadTitle("");
      setAcceptedRights(false);
    },
  });

  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-24 px-4">
        <div className="w-16 h-16 rounded-3xl bg-bronze border border-gold-antique/30 mx-auto mb-4 flex items-center justify-center shadow-gold">
          <Sparkles className="w-8 h-8 text-gold-champagne" />
        </div>
        <h2 className="font-editorial text-2xl font-bold text-gold-champagne mb-2">Artist Ecosystem</h2>
        <p className="text-xs text-sonora-muted mb-6">
          Claim your verified artist profile, upload authorized compositions, and reach a discerning audience.
        </p>
        <GoldButton onClick={() => openAuthModal("login")}>Sign In to Continue</GoldButton>
      </div>
    );
  }

  const isVerifiedArtist = Boolean(artistData?.profile);

  return (
    <div className="space-y-10 pb-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-bronze/70 via-charcoal to-obsidian border border-gold-antique/30 shadow-surface">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-obsidian text-xs font-mono text-gold-champagne tracking-widest uppercase mb-3 border border-gold-antique/20">
          <Shield className="w-3.5 h-3.5 text-gold-antique" />
          Artist Portal & Licensing Gateway
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-extrabold text-gold-warm">
          {isVerifiedArtist ? `Welcome, ${artistData?.profile?.name}` : "Claim Your Artist Profile"}
        </h1>
        <p className="text-xs text-sonora-muted max-w-xl mt-1">
          SONORA is committed to fair compensation, legal rights transparency, and direct artist empowerment.
        </p>
      </div>

      {!isVerifiedArtist ? (
        /* Claim Form */
        <div className="p-8 rounded-3xl bg-charcoal/80 border border-gold-antique/20 max-w-xl">
          <h2 className="font-editorial text-xl font-bold text-gold-champagne mb-2">Verification Application</h2>
          <p className="text-xs text-sonora-muted mb-6">
            Provide your stage moniker and legal identity. We verify ownership before granting upload privileges.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              claimMutation.mutate();
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-gold-warm mb-1">Artist / Moniker Name</label>
              <input
                type="text"
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                placeholder="e.g. Aurelia Vance"
                className="w-full bg-obsidian border border-gold-fracture rounded-xl px-4 py-2.5 text-xs text-gold-warm focus:outline-none focus:border-gold-antique"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gold-warm mb-1">Legal Full Name</label>
              <input
                type="text"
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                placeholder="e.g. Aurelia Catherine Vance"
                className="w-full bg-obsidian border border-gold-fracture rounded-xl px-4 py-2.5 text-xs text-gold-warm focus:outline-none focus:border-gold-antique"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gold-warm mb-1">Official Website or Discography Link</label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://aureliavance.com"
                className="w-full bg-obsidian border border-gold-fracture rounded-xl px-4 py-2.5 text-xs text-gold-warm focus:outline-none focus:border-gold-antique"
              />
            </div>

            <GoldButton type="submit" disabled={claimMutation.isPending} className="w-full mt-4">
              {claimMutation.isPending ? "Submitting..." : "Submit Verification Claim"}
            </GoldButton>
          </form>
        </div>
      ) : (
        /* Verified Artist Upload Dashboard */
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-charcoal/70 border border-gold-fracture/60">
              <span className="text-xs font-mono text-sonora-muted">Monthly Listeners</span>
              <p className="font-editorial text-2xl font-bold text-gold-champagne mt-1">12,480</p>
            </div>
            <div className="p-5 rounded-2xl bg-charcoal/70 border border-gold-fracture/60">
              <span className="text-xs font-mono text-sonora-muted">Total Stream Hours</span>
              <p className="font-editorial text-2xl font-bold text-gold-champagne mt-1">480.5 hrs</p>
            </div>
            <div className="p-5 rounded-2xl bg-charcoal/70 border border-gold-fracture/60">
              <span className="text-xs font-mono text-sonora-muted">Verified Status</span>
              <p className="font-editorial text-sm font-bold text-emerald-400 mt-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Active Rights Holder
              </p>
            </div>
          </div>

          {/* Upload Form with Rights Declaration */}
          <div className="p-8 rounded-3xl bg-charcoal/80 border border-gold-antique/20 max-w-2xl">
            <h2 className="font-editorial text-xl font-bold text-gold-champagne mb-2 flex items-center gap-2">
              <Upload className="w-5 h-5 text-gold-antique" /> Upload Authorized Master Audio
            </h2>
            <p className="text-xs text-sonora-muted mb-6">
              Upload original master recordings with explicit ownership declarations.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                uploadMutation.mutate();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-gold-warm mb-1">Track Title</label>
                <input
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Nocturne in Smoked Bronze"
                  className="w-full bg-obsidian border border-gold-fracture rounded-xl px-4 py-2.5 text-xs text-gold-warm focus:outline-none focus:border-gold-antique"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gold-warm mb-1">Duration (Seconds)</label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-obsidian border border-gold-fracture rounded-xl px-4 py-2.5 text-xs text-gold-warm focus:outline-none focus:border-gold-antique"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gold-warm mb-1">License Model</label>
                  <select
                    value={rightsType}
                    onChange={(e) => setRightsType(e.target.value)}
                    className="w-full bg-obsidian border border-gold-fracture rounded-xl px-4 py-2.5 text-xs text-gold-warm focus:outline-none focus:border-gold-antique"
                  >
                    <option value="creative_commons">Creative Commons (CC-BY 4.0)</option>
                    <option value="original_composition">Direct Original Composition</option>
                    <option value="exclusive_license">Exclusive Platform License</option>
                  </select>
                </div>
              </div>

              {/* Mandatory Legal Rights Declaration Checkbox */}
              <div className="p-4 rounded-xl bg-obsidian border border-gold-antique/20 space-y-2 mt-4">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="rightsDecl"
                    checked={acceptedRights}
                    onChange={(e) => setAcceptedRights(e.target.checked)}
                    className="mt-0.5 accent-gold-antique cursor-pointer"
                    required
                  />
                  <label htmlFor="rightsDecl" className="text-xs text-gold-warm/90 leading-relaxed cursor-pointer select-none">
                    I declare and warrant that I am the sole author, composer, or authorized rights holder of this recording. I grant SONORA the non-exclusive worldwide right to encode, stream, and feature this track.
                  </label>
                </div>
              </div>

              <GoldButton type="submit" disabled={!acceptedRights || !uploadTitle.trim() || uploadMutation.isPending} className="w-full mt-2">
                {uploadMutation.isPending ? "Verifying & Ingesting..." : "Publish Authorized Release"}
              </GoldButton>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

