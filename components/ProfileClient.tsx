"use client";

import { useLayoutEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Camera,
  Check,
  CheckCircle2,
  Flame,
  Loader2,
  MessageSquare,
  Palette,
  Save,
  Search,
  Trash2,
  Trophy,
  UserMinus,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import {
  AVATAR_COLORS,
  AVATAR_ICONS,
  PROFILE_TITLE_PRESETS,
  getAvatarColorPreset,
  getWeeklyLeague,
} from "@/lib/avatar-presets";
import { UserAvatar } from "@/components/UserAvatar";
import { LogoutButton } from "@/components/LogoutButton";
import { AchievementsPanel } from "@/components/AchievementsPanel";
import { SocialLinksBar } from "@/components/SocialLinksBar";
import { CareerBadge } from "@/components/CareerBadge";
import { ProfileOfficeShowcase } from "@/components/ProfileOfficeShowcase";
import {
  CertificatesSection,
  type CertificateTrackRow,
} from "@/components/CertificatesSection";
import {
  UserActivityFeed,
  type ProfileActivityComment,
  type ProfileActivityPost,
} from "@/components/UserActivityFeed";
import type {
  AchievementItem,
  ActivityCalendarData,
} from "@/lib/achievements";

export interface ProfileUserData {
  id: string;
  email: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
  bio: string | null;
  title: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  avatarColor: string;
  avatarIcon: string;
  equippedFrame?: string | null;
  equippedDeskItems?: string[];
  xp: number;
  weeklyXp: number;
  streak: number;
  lives: number;
  maxLives: number;
  completedLessons: number;
  completedTickets: number;
  friendsCount: number;
}

export interface SwitchableProfile {
  id: string;
  name: string | null;
  username: string;
  title: string;
  avatarUrl: string | null;
  avatarColor: string;
  avatarIcon: string;
  equippedFrame?: string | null;
  equippedDeskItems?: string[];
  xp: number;
  weeklyXp: number;
  streak: number;
}

interface ProfileClientProps {
  currentUser: ProfileUserData;
  allProfiles: SwitchableProfile[];
  initialFriendIds: string[];
  achievements: AchievementItem[];
  activityCalendar: ActivityCalendarData;
  certificateTracks: CertificateTrackRow[];
  userPosts: ProfileActivityPost[];
  userComments: ProfileActivityComment[];
  allowAccountSwitch: boolean;
}

async function compressGalleryImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Selecione um arquivo de imagem válido (JPG, PNG ou WebP).");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("A foto selecionada é muito grande (máximo 8 MB).");
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Não foi possível ler a imagem selecionada."));
      el.src = bitmapUrl;
    });

    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Seu navegador não suportou o processamento da imagem.");

    // Recorte quadrado centralizado
    const minSide = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - minSide) / 2;
    const sy = (img.naturalHeight - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

    const webp = canvas.toDataURL("image/webp", 0.82);
    if (webp.startsWith("data:image/webp") && webp.length < 170_000) {
      return webp;
    }
    const jpeg = canvas.toDataURL("image/jpeg", 0.82);
    if (jpeg.length >= 170_000) {
      return canvas.toDataURL("image/jpeg", 0.65);
    }
    return jpeg;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export function ProfileClient({
  currentUser,
  allProfiles,
  initialFriendIds,
  achievements,
  activityCalendar,
  certificateTracks,
  userPosts,
  userComments,
  allowAccountSwitch,
}: ProfileClientProps) {
  const router = useRouter();
  const [mode, setMode] = useState<
    "achievements" | "community" | "edit" | "friends" | "create"
  >("achievements");

  // Edição do perfil atual
  const [name, setName] = useState(currentUser.name ?? "");
  const [username, setUsername] = useState(currentUser.username);
  const [bio, setBio] = useState(currentUser.bio ?? "");
  const [title, setTitle] = useState(currentUser.title);
  const [githubUrl, setGithubUrl] = useState(currentUser.githubUrl ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(currentUser.linkedinUrl ?? "");
  const [instagramUrl, setInstagramUrl] = useState(currentUser.instagramUrl ?? "");
  const [avatarColor, setAvatarColor] = useState(currentUser.avatarColor);
  const [avatarIcon, setAvatarIcon] = useState(currentUser.avatarIcon);
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl ?? "");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Criação de novo perfil
  const [newName, setNewName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newBio, setNewBio] = useState("");
  const [newTitle, setNewTitle] = useState("Code Explorer");
  const [newColor, setNewColor] = useState("ember");
  const [newIcon, setNewIcon] = useState("rocket");
  const [newAvatarUrl, setNewAvatarUrl] = useState("");

  // Busca & gerenciamento de amigos direto no perfil
  const [friendIds, setFriendIds] = useState<Set<string>>(() => new Set(initialFriendIds));
  const [peopleSearch, setPeopleSearch] = useState("");
  const [busyFriendId, setBusyFriendId] = useState<string | null>(null);
  const [friendFeedback, setFriendFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [saving, setSaving] = useState(false);
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Sincroniza amizades vindas do servidor (ex: após adicionar/remover pela GlobalSearch)
  const friendIdsPropKey = [...initialFriendIds].sort().join(",");
  const [prevFriendIdsKey, setPrevFriendIdsKey] = useState(friendIdsPropKey);
  if (prevFriendIdsKey !== friendIdsPropKey) {
    setPrevFriendIdsKey(friendIdsPropKey);
    setFriendIds(new Set(initialFriendIds));
  }

  useLayoutEffect(() => {
    return () => {
      setFeedback(null);
      setFriendFeedback(null);
    };
  }, []);

  const previewName = mode === "create" ? newName || "Novo Dev" : name || currentUser.username;
  const previewUsername =
    mode === "create" ? newUsername || "seu_username" : username || currentUser.username;
  const previewTitle = mode === "create" ? newTitle : title;
  const previewBio =
    mode === "create"
      ? newBio || "Pronto para evoluir e competir na DevLearn."
      : bio;
  const previewColor = mode === "create" ? newColor : avatarColor;
  const previewIcon = mode === "create" ? newIcon : avatarIcon;
  const previewAvatarUrl = mode === "create" ? newAvatarUrl : avatarUrl;

  const colorPreset = getAvatarColorPreset(previewColor);
  const league = getWeeklyLeague(currentUser.weeklyXp);
  const level = Math.floor(currentUser.xp / 100) + 1;

  const otherProfiles = allProfiles.filter((p) => p.id !== currentUser.id);
  const pq = peopleSearch.trim().toLowerCase().replace(/^@+/, "");
  const filteredPeople = pq
    ? otherProfiles.filter(
        (p) =>
          p.username.toLowerCase().includes(pq) ||
          (p.name?.toLowerCase().includes(pq) ?? false) ||
          p.title.toLowerCase().includes(pq)
      )
    : otherProfiles;

  async function handleGalleryPhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingPhoto(true);
    setFeedback(null);
    try {
      const dataUrl = await compressGalleryImage(file);
      setAvatarUrl(dataUrl);
      setFeedback({
        type: "success",
        message: "Foto carregada! Clique em 'Salvar Customização' para aplicar no seu perfil.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Não foi possível processar a imagem da galeria.",
      });
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSaveEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          username,
          bio,
          title,
          githubUrl,
          linkedinUrl,
          instagramUrl,
          avatarColor,
          avatarIcon,
          avatarUrl,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        user?: {
          name: string | null;
          username: string;
          bio: string | null;
          title: string;
          githubUrl: string | null;
          linkedinUrl: string | null;
          instagramUrl: string | null;
          avatarColor: string;
          avatarIcon: string;
          avatarUrl: string | null;
        };
      };
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Erro ao atualizar perfil." });
        return;
      }
      if (data.user) {
        setName(data.user.name ?? "");
        setUsername(data.user.username);
        setBio(data.user.bio ?? "");
        setTitle(data.user.title);
        setGithubUrl(data.user.githubUrl ?? "");
        setLinkedinUrl(data.user.linkedinUrl ?? "");
        setInstagramUrl(data.user.instagramUrl ?? "");
        setAvatarColor(data.user.avatarColor);
        setAvatarIcon(data.user.avatarIcon);
        setAvatarUrl(data.user.avatarUrl ?? "");
      }
      setFeedback({ type: "success", message: "Perfil atualizado com sucesso!" });
      router.refresh();
    } catch {
      setFeedback({ type: "error", message: "Falha de conexão ao salvar perfil." });
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          username: newUsername,
          email: newEmail,
          bio: newBio,
          title: newTitle,
          avatarColor: newColor,
          avatarIcon: newIcon,
          avatarUrl: newAvatarUrl,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        user?: { username: string };
      };
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Erro ao criar perfil." });
        return;
      }
      window.location.reload();
    } catch {
      setFeedback({ type: "error", message: "Falha de conexão ao criar perfil." });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleFriend(target: SwitchableProfile) {
    const isAlreadyFriend = friendIds.has(target.id);
    setBusyFriendId(target.id);
    setFriendFeedback(null);
    setFriendIds((prev) => {
      const next = new Set(prev);
      if (isAlreadyFriend) next.delete(target.id);
      else next.add(target.id);
      return next;
    });
    try {
      const url = isAlreadyFriend
        ? `/api/friends?friendId=${encodeURIComponent(target.id)}`
        : "/api/friends";
      const res = await fetch(url, {
        method: isAlreadyFriend ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendId: target.id }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFriendIds((prev) => {
          const next = new Set(prev);
          if (isAlreadyFriend) next.add(target.id);
          else next.delete(target.id);
          return next;
        });
        setFriendFeedback({ type: "error", message: data.error || "Erro ao atualizar amigo." });
        return;
      }
      setFriendFeedback({
        type: "success",
        message: isAlreadyFriend
          ? `@${target.username} removido da sua lista de amigos.`
          : `@${target.username} adicionado aos seus amigos!`,
      });
      router.refresh();
    } catch {
      setFriendIds((prev) => {
        const next = new Set(prev);
        if (isAlreadyFriend) next.add(target.id);
        else next.delete(target.id);
        return next;
      });
      setFriendFeedback({ type: "error", message: "Erro de conexão ao atualizar amigo." });
    } finally {
      setBusyFriendId(null);
    }
  }

  async function handleSwitchProfile(userId: string) {
    if (userId === currentUser.id) return;
    setSwitchingId(userId);
    try {
      const res = await fetch("/api/profile/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        window.location.reload();
      }
    } finally {
      setSwitchingId(null);
    }
  }

  return (
    <div className="space-y-7">
      {/* Cartão de Preview do Perfil */}
      <section className={`rounded-xl border p-6 ${colorPreset.banner}`}>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <UserAvatar
              name={previewName}
              username={previewUsername}
              avatarUrl={previewAvatarUrl}
              avatarColor={previewColor}
              avatarIcon={previewIcon}
              size="xl"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {previewName}
                </h1>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${colorPreset.badge}`}
                >
                  {previewTitle}
                </span>
              </div>
              <p className="font-mono text-sm text-ink-muted">@{previewUsername}</p>
              {previewBio && <p className="max-w-xl text-sm text-ink-muted">{previewBio}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-2">
            <div className="rounded-lg border border-line bg-canvas/80 px-3.5 py-2.5">
              <p className="font-mono text-[10px] uppercase text-ink-subtle">Nível</p>
              <p className="mt-0.5 flex items-center gap-1 font-mono text-sm font-bold text-ink">
                <Award className="h-3.5 w-3.5 text-ember" /> {level}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas/80 px-3.5 py-2.5">
              <p className="font-mono text-[10px] uppercase text-ink-subtle">XP Semanal</p>
              <p className="mt-0.5 flex items-center gap-1 font-mono text-sm font-bold text-sage">
                <Zap className="h-3.5 w-3.5" /> {currentUser.weeklyXp}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas/80 px-3.5 py-2.5">
              <p className="font-mono text-[10px] uppercase text-ink-subtle">Ofensiva</p>
              <p className="mt-0.5 flex items-center gap-1 font-mono text-sm font-bold text-ochre">
                <Flame className="h-3.5 w-3.5" /> {currentUser.streak}d
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas/80 px-3.5 py-2.5">
              <p className="font-mono text-[10px] uppercase text-ink-subtle">Amigos</p>
              <p className="mt-0.5 flex items-center gap-1 font-mono text-sm font-bold text-ink">
                <Users className="h-3.5 w-3.5 text-cobalt" /> {friendIds.size}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-xs text-ink-muted">
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${league.accent}`}
          >
            <Trophy className="h-3 w-3" />
            {league.name}
          </span>
          <CareerBadge completedTickets={currentUser.completedTickets} />
          <span className="font-mono">{currentUser.xp} XP totais</span>
          <span>•</span>
          <span>{currentUser.completedLessons} lições concluídas</span>
          <span>•</span>
          <span className="font-mono text-ochre">
            {achievements.filter((a) => a.unlocked).length}/{achievements.length} medalhas
          </span>
        </div>

        {(currentUser.githubUrl || currentUser.linkedinUrl || currentUser.instagramUrl) && (
          <div className="mt-3">
            <SocialLinksBar
              githubUrl={currentUser.githubUrl}
              linkedinUrl={currentUser.linkedinUrl}
              instagramUrl={currentUser.instagramUrl}
            />
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Coluna Principal */}
        <div className="space-y-5 lg:col-span-8">
          <div className="inline-flex flex-wrap rounded-lg border border-line bg-surface p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("achievements");
                setFeedback(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 transition ${
                mode === "achievements"
                  ? "bg-elevated text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <Award className="h-3.5 w-3.5 text-ochre" />
              <span>Conquistas &amp; Atividade</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("community");
                setFeedback(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 transition ${
                mode === "community"
                  ? "bg-elevated text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5 text-ember" />
              <span>Comentários &amp; Posts ({userPosts.length + userComments.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("edit");
                setFeedback(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 transition ${
                mode === "edit"
                  ? "bg-elevated text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <Palette className="h-3.5 w-3.5 text-ember" />
              <span>Customizar Perfil</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("friends");
                setFriendFeedback(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 transition ${
                mode === "friends"
                  ? "bg-elevated text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <UserPlus className="h-3.5 w-3.5 text-sage" />
              <span>Amigos &amp; Buscar Pessoas ({friendIds.size})</span>
            </button>
            {allowAccountSwitch && (
              <button
                type="button"
                onClick={() => {
                  setMode("create");
                  setFeedback(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 transition ${
                  mode === "create"
                    ? "bg-elevated text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <Users className="h-3.5 w-3.5 text-ochre" />
                <span>Criar Perfil (Dev)</span>
              </button>
            )}
          </div>

          {mode === "achievements" && (
            <div className="space-y-6">
              <ProfileOfficeShowcase
                ownerName={currentUser.name || currentUser.username}
                avatarColor={avatarColor}
                deskItems={currentUser.equippedDeskItems ?? []}
                completedTickets={currentUser.completedTickets}
                isOwnProfile
              />
              <CertificatesSection tracks={certificateTracks} canIssue />
              <AchievementsPanel
                achievements={achievements}
                calendar={activityCalendar}
              />
            </div>
          )}

          {mode === "community" && (
            <UserActivityFeed
              posts={userPosts}
              comments={userComments}
              userLabel="Você"
            />
          )}

          {mode === "edit" && (
            <form
              onSubmit={handleSaveEdit}
              className="space-y-5 rounded-xl border border-line bg-surface p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Nome
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ember"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    @Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 font-mono text-sm text-ink outline-none focus:border-ember"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Título do Perfil
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ember"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PROFILE_TITLE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTitle(preset)}
                      className={`rounded-md border px-2.5 py-1 text-xs transition ${
                        title === preset
                          ? "border-ember bg-ember/15 text-ink"
                          : "border-line bg-canvas text-ink-muted hover:border-line-active hover:text-ink"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Bio
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Fale sobre sua stack, projetos ou objetivo de estudo..."
                  className="w-full resize-none rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ember"
                />
              </div>

              <div>
                <span className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Cor do Perfil
                </span>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setAvatarColor(c.id)}
                      className={`flex flex-col items-center gap-1.5 rounded-lg border p-2 text-[11px] font-medium transition ${
                        avatarColor === c.id
                          ? "border-ink bg-elevated text-ink"
                          : "border-line bg-canvas text-ink-muted hover:border-line-active"
                      }`}
                    >
                      <span className={`h-4 w-4 rounded-full ${c.swatch}`} />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Ícone do Avatar
                </span>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {AVATAR_ICONS.map((ic) => (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() => {
                        setAvatarIcon(ic.id);
                        setAvatarUrl("");
                      }}
                      className={`flex flex-col items-center gap-1.5 rounded-lg border p-2 text-[11px] font-medium transition ${
                        avatarIcon === ic.id && !avatarUrl
                          ? "border-ember bg-elevated text-ink"
                          : "border-line bg-canvas text-ink-muted hover:border-line-active"
                      }`}
                    >
                      <UserAvatar avatarColor={avatarColor} avatarIcon={ic.id} size="sm" />
                      <span>{ic.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Foto da Galeria ou URL */}
              <div className="space-y-3 rounded-xl border border-line bg-canvas p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                      Foto de Perfil (Galeria ou Link)
                    </span>
                    <p className="mt-0.5 text-xs text-ink-subtle">
                      Escolha uma foto direto do seu celular/computador ou cole um link HTTPS.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-ember/45 bg-ember/15 px-3 py-1.5 text-xs font-semibold text-ember transition hover:bg-ember hover:text-[#100F0E]">
                      {uploadingPhoto ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Camera className="h-3.5 w-3.5" />
                      )}
                      <span>Escolher da galeria</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleGalleryPhotoChange}
                        disabled={uploadingPhoto || saving}
                        className="hidden"
                      />
                    </label>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl("")}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-ember/40 hover:text-ember"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>
                </div>

                {avatarUrl.startsWith("data:image/") ? (
                  <p className="font-mono text-[11px] text-sage">
                    ✓ Foto da galeria pronta para salvar (recorte quadrado otimizado).
                  </p>
                ) : (
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="Ou cole uma URL HTTPS: https://github.com/seu-usuario.png"
                    className="w-full rounded-lg border border-line-active bg-surface px-3.5 py-2 text-xs text-ink placeholder-ink-subtle outline-none focus:border-ember"
                  />
                )}
              </div>

              {/* Redes Sociais (GitHub, LinkedIn, Instagram) */}
              <div className="space-y-3 rounded-xl border border-line bg-canvas p-4">
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Redes Sociais (Opcional)
                  </span>
                  <p className="mt-0.5 text-xs text-ink-subtle">
                    Digite seu @usuario ou cole o link completo — exibiremos no seu perfil público.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                      GitHub
                    </label>
                    <input
                      type="text"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="seu-usuario ou link"
                      className="w-full rounded-lg border border-line-active bg-surface px-3 py-2 text-xs text-ink placeholder-ink-subtle outline-none focus:border-ember"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                      LinkedIn
                    </label>
                    <input
                      type="text"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="seu-nome ou link"
                      className="w-full rounded-lg border border-line-active bg-surface px-3 py-2 text-xs text-ink placeholder-ink-subtle outline-none focus:border-ember"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                      Instagram
                    </label>
                    <input
                      type="text"
                      value={instagramUrl}
                      onChange={(e) => setInstagramUrl(e.target.value)}
                      placeholder="@seu.perfil ou link"
                      className="w-full rounded-lg border border-line-active bg-surface px-3 py-2 text-xs text-ink placeholder-ink-subtle outline-none focus:border-ember"
                    />
                  </div>
                </div>
              </div>

              {feedback && (
                <div
                  className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
                    feedback.type === "success"
                      ? "border-sage/40 bg-sage/10 text-sage"
                      : "border-ember/40 bg-ember/10 text-ember"
                  }`}
                >
                  {feedback.type === "success" && <CheckCircle2 className="h-4 w-4" />}
                  <span>{feedback.message}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-ember px-5 py-2.5 text-sm font-semibold text-[#100F0E] transition hover:bg-ember-hover disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Salvar Customização</span>
                </button>
              </div>
            </form>
          )}

          {mode === "friends" && (
            <div className="space-y-4 rounded-xl border border-line bg-surface p-6">
              <div>
                <h2 className="text-base font-bold text-ink">
                  Pesquisar e Adicionar Pessoas
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Busque por nome, <code className="font-mono text-ink">@username</code> ou título
                  para adicionar amigos e competir na liga semanal.
                </p>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="text"
                  value={peopleSearch}
                  onChange={(e) => setPeopleSearch(e.target.value)}
                  placeholder="Buscar dev por nome ou @username..."
                  className="w-full rounded-lg border border-line-active bg-canvas py-2.5 pl-9 pr-3 text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
                />
              </div>

              {friendFeedback && (
                <p
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                    friendFeedback.type === "success"
                      ? "border-sage/35 bg-sage/10 text-sage"
                      : "border-ember/35 bg-ember/10 text-ember"
                  }`}
                >
                  {friendFeedback.message}
                </p>
              )}

              {filteredPeople.length === 0 ? (
                <p className="rounded-lg border border-dashed border-line p-6 text-center text-xs text-ink-muted">
                  Nenhuma pessoa encontrada para &ldquo;{peopleSearch}&rdquo;.
                </p>
              ) : (
                <div className="space-y-2">
                  {filteredPeople.map((person) => {
                    const isFriend = friendIds.has(person.id);
                    const isBusy = busyFriendId === person.id;

                    return (
                      <div
                        key={person.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-canvas p-3"
                      >
                        <Link
                          href={`/u/${person.username}`}
                          className="group flex min-w-0 flex-1 items-center gap-3"
                        >
                          <UserAvatar
                            name={person.name}
                            username={person.username}
                            avatarUrl={person.avatarUrl}
                            avatarColor={person.avatarColor}
                            avatarIcon={person.avatarIcon}
                            size="md"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink transition group-hover:text-ember">
                              {person.name || person.username}
                            </p>
                            <p className="truncate font-mono text-xs text-ink-muted">
                              @{person.username} • {person.title}
                            </p>
                            <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-sage">
                              <Zap className="h-3 w-3" />
                              {person.weeklyXp} XP/sem
                            </p>
                          </div>
                        </Link>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleFriend(person)}
                          className={`ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                            isFriend
                              ? "border-sage/35 bg-sage/10 text-sage hover:border-ember/40 hover:bg-ember/10 hover:text-ember"
                              : "border-line-active bg-elevated text-ink hover:border-ember hover:bg-ember hover:text-[#100F0E]"
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : isFriend ? (
                            <>
                              <UserMinus className="h-3.5 w-3.5" />
                              <span>Remover</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="h-3.5 w-3.5" />
                              <span>Adicionar</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {mode === "create" && (
            <form
              onSubmit={handleCreateProfile}
              className="space-y-5 rounded-xl border border-line bg-surface p-6"
            >
              <div>
                <h2 className="text-base font-bold text-ink">Criar Novo Perfil</h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Crie uma nova conta personalizada e entre nela automaticamente.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Nome *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ex: Miguel Dev"
                    className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ember"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    @Username *
                  </label>
                  <input
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="Ex: miguelcode"
                    className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 font-mono text-sm text-ink outline-none focus:border-ember"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    E-mail (Opcional)
                  </label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="voce@devlearn.com"
                    className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ember"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Título
                  </label>
                  <select
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ember"
                  >
                    {PROFILE_TITLE_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Bio
                </label>
                <input
                  type="text"
                  value={newBio}
                  onChange={(e) => setNewBio(e.target.value)}
                  placeholder="Ex: Estudando TypeScript e arquitetura backend"
                  className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ember"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <span className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Cor
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {AVATAR_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setNewColor(c.id)}
                        title={c.label}
                        className={`h-7 w-7 rounded-full ${c.swatch} transition ${
                          newColor === c.id
                            ? "scale-110 ring-2 ring-ink ring-offset-2 ring-offset-surface"
                            : "opacity-70 hover:opacity-100"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <span className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Ícone
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_ICONS.map((ic) => (
                      <button
                        key={ic.id}
                        type="button"
                        onClick={() => setNewIcon(ic.id)}
                        className={`rounded-lg border p-1 transition ${
                          newIcon === ic.id
                            ? "border-ember bg-elevated"
                            : "border-line bg-canvas opacity-70 hover:opacity-100"
                        }`}
                      >
                        <UserAvatar avatarColor={newColor} avatarIcon={ic.id} size="sm" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  URL de Foto (Opcional)
                </label>
                <input
                  type="url"
                  value={newAvatarUrl}
                  onChange={(e) => setNewAvatarUrl(e.target.value)}
                  placeholder="https://github.com/seu-usuario.png"
                  className="w-full rounded-lg border border-line-active bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-subtle outline-none focus:border-ember"
                />
              </div>

              {feedback && (
                <p
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                    feedback.type === "success"
                      ? "border-sage/40 bg-sage/10 text-sage"
                      : "border-ember/40 bg-ember/10 text-ember"
                  }`}
                >
                  {feedback.message}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-[#100F0E] transition hover:bg-white disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserPlus className="h-4 w-4" />
                  )}
                  <span>Criar e Entrar</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Sidebar: Conta / Segurança (ou Alternar Conta em Dev Local) */}
        <aside className="lg:col-span-4">
          {allowAccountSwitch ? (
            <div className="sticky top-20 rounded-xl border border-line bg-surface p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-ember" />
                  <h2 className="text-sm font-bold text-ink">Alternar Conta (Dev)</h2>
                </div>
                <LogoutButton showLabel />
              </div>
              <p className="mb-4 text-xs text-ink-muted">
                Disponível apenas em desenvolvimento local para testar competições e grupos entre
                perfis.
              </p>

              <div className="space-y-2">
                {allProfiles.map((prof) => {
                  const isActive = prof.id === currentUser.id;
                  const isBusy = switchingId === prof.id;

                  return (
                    <button
                      key={prof.id}
                      type="button"
                      disabled={isActive || isBusy}
                      onClick={() => handleSwitchProfile(prof.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border p-2.5 text-left transition ${
                        isActive
                          ? "border-ember/50 bg-elevated"
                          : "border-line bg-canvas hover:border-line-active"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <UserAvatar
                          name={prof.name}
                          username={prof.username}
                          avatarUrl={prof.avatarUrl}
                          avatarColor={prof.avatarColor}
                          avatarIcon={prof.avatarIcon}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink">
                            {prof.name || prof.username}
                          </p>
                          <p className="truncate font-mono text-[11px] text-ink-subtle">
                            @{prof.username} • {prof.weeklyXp} XP/sem
                          </p>
                        </div>
                      </div>

                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-ember" />
                      ) : isActive ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded bg-ember/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-ember">
                          <Check className="h-3 w-3" /> Ativo
                        </span>
                      ) : (
                        <span className="shrink-0 text-[11px] font-medium text-ink-muted">
                          Entrar
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="sticky top-20 space-y-4 rounded-xl border border-line bg-surface p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-ink">Sua Conta</h2>
                <LogoutButton showLabel />
              </div>
              <div className="space-y-2 rounded-lg border border-line bg-canvas p-3.5 text-xs">
                <p className="text-ink-subtle">E-mail conectado</p>
                <p className="font-mono font-medium text-ink">{currentUser.email}</p>
              </div>
              <p className="text-xs leading-relaxed text-ink-muted">
                Sua sessão está protegida por cookie HttpOnly assinado. Use a aba{" "}
                <strong className="text-ink">Amigos &amp; Buscar Pessoas</strong> para encontrar
                colegas pelo @username.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
