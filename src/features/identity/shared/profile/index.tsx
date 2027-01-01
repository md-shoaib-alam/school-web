"use client";

import { useUrlTab } from "@/hooks/use-url-tab";
import { useState } from "react";
import { useTheme } from "next-themes";
import { useAppStore, STORAGE_KEYS } from "@/store/use-app-store";
import {
  User,
  Palette,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

// UI Components
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Sub-components
import { ProfileHero } from "./ProfileHero";
import { ProfileDetails } from "./ProfileDetails";
import { SecuritySettings } from "./SecuritySettings";
import { EditProfileDialog } from "./EditProfileDialog";
import { TeacherProfile } from "./TeacherProfile";
import { StaffProfile } from "./StaffProfile";
import { StudentProfile } from "./StudentProfile";
import { TeacherProfileSkeleton } from "./TeacherProfileSkeleton";

export function UserProfileScreen() {
  const [section, selectSection] = useUrlTab("overview", ["overview", "settings"]);
  const { theme, setTheme } = useTheme();
  const { currentUser, currentTenantName, currentTenantSlug } = useAppStore();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [editTeacher, setEditTeacher] = useState({
    dateOfBirth: "",
    gender: "",
    bloodGroup: "",
    maritalStatus: "",
    nationality: "",
    religion: "",
    panNumber: "",
    aadhaarNumber: "",
  });

  if (!currentUser) return <TeacherProfileSkeleton />;

  const initials = currentUser.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const getSchoolUrl = () => {
    if (typeof window === "undefined" || !currentUser) return "";
    const slug = currentTenantSlug || currentUser.tenantSlug || "";
    return `${window.location.origin}/${slug}`;
  };

  const handlePasswordChange = () => {
    window.dispatchEvent(new CustomEvent("open-change-password"));
  };

  const handleOpenEdit = () => {
    setEditName(currentUser?.name || "");
    setEditPhone(currentUser?.phone || "");
    setEditAddress(currentUser?.address || "");
    setEditAvatar(currentUser?.avatar || "");
    const tp = currentUser?.teacherProfile || currentUser?.staffProfile || currentUser?.studentProfile;
    setEditTeacher({
      dateOfBirth: tp?.dateOfBirth || "",
      gender: tp?.gender || "",
      bloodGroup: tp?.bloodGroup || "",
      maritalStatus: tp?.maritalStatus || "",
      nationality: tp?.nationality || "",
      religion: tp?.religion || "",
      panNumber: "panNumber" in (tp ?? {}) ? (tp as any).panNumber || "" : "",
      aadhaarNumber: tp?.aadhaarNumber || "",
    });
    setIsEditOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      toast.error("Name cannot be empty!");
      return;
    }

    setSavingProfile(true);
    try {
      const isTeacher = currentUser?.role === "teacher" || currentUser?.role === "staff" || currentUser?.role === "student";
      const res = await apiFetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isTeacher
            ? { name: editName.trim(), address: editAddress, avatar: editAvatar, ...editTeacher }
            : { name: editName.trim(), phone: editPhone, address: editAddress, avatar: editAvatar }
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        toast.error(data.error || "Failed to update profile");
        return;
      }

      const updatedUser = { ...currentUser!, ...(data.user ?? {}) };
      useAppStore.setState({ currentUser: updatedUser });
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
        localStorage.removeItem("schoolsaas_profile_cache_time");
      }

      setIsEditOpen(false);
      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Error updating profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image file is too large! Please choose a file smaller than 2MB.");
      return;
    }
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setEditAvatar(reader.result as string);
      toast.success("Profile photo uploaded!");
    };
    reader.readAsDataURL(file);
  };

  if (currentUser.role === "teacher") {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <TeacherProfile
          user={currentUser}
          initials={initials}
          onEditClick={handleOpenEdit}
          tenantName={currentTenantName}
        />

        <EditProfileDialog
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
          initials={initials}
          editName={editName}
          setEditName={setEditName}
          editPhone={editPhone}
          setEditPhone={setEditPhone}
          editAddress={editAddress}
          setEditAddress={setEditAddress}
          editAvatar={editAvatar}
          setEditAvatar={setEditAvatar}
          onFileChange={handleFileChange}
          onSave={handleSaveProfile}
          saving={savingProfile}
          role="teacher"
          email={currentUser.email}
          teacherFields={editTeacher}
          setTeacherFields={setEditTeacher}
        />
      </div>
    );
  }

  if (currentUser.role === "staff") {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <StaffProfile
          user={currentUser}
          initials={initials}
          onEditClick={handleOpenEdit}
          tenantName={currentTenantName}
        />

        <EditProfileDialog
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
          initials={initials}
          editName={editName}
          setEditName={setEditName}
          editPhone={editPhone}
          setEditPhone={setEditPhone}
          editAddress={editAddress}
          setEditAddress={setEditAddress}
          editAvatar={editAvatar}
          setEditAvatar={setEditAvatar}
          onFileChange={handleFileChange}
          onSave={handleSaveProfile}
          saving={savingProfile}
          role="staff"
          email={currentUser.email}
          teacherFields={editTeacher}
          setTeacherFields={setEditTeacher}
        />
      </div>
    );
  }

  if (currentUser.role === "student") {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <StudentProfile
          user={currentUser}
          initials={initials}
          onEditClick={handleOpenEdit}
          tenantName={currentTenantName}
        />

        <EditProfileDialog
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
          initials={initials}
          editName={editName}
          setEditName={setEditName}
          editPhone={editPhone}
          setEditPhone={setEditPhone}
          editAddress={editAddress}
          setEditAddress={setEditAddress}
          editAvatar={editAvatar}
          setEditAvatar={setEditAvatar}
          onFileChange={handleFileChange}
          onSave={handleSaveProfile}
          saving={savingProfile}
          role="student"
          email={currentUser.email}
          teacherFields={editTeacher}
          setTeacherFields={setEditTeacher}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-300">
      <ProfileHero 
        user={currentUser}
        initials={initials}
        onEditClick={handleOpenEdit}
        tenantName={currentTenantName}
      />

      <Tabs value={section} onValueChange={selectSection} className="w-full space-y-4">
        <TabsList
          pillClassName="rounded-full bg-brand dark:bg-brand shadow-xs"
          className="grid w-full sm:inline-flex sm:w-fit grid-cols-2 bg-card dark:bg-zinc-900 p-1 rounded-full border border-slate-200/90 dark:border-zinc-800 shadow-2xs h-11"
        >
          <TabsTrigger
            value="overview"
            className="rounded-full px-3 sm:px-5 font-semibold text-xs sm:text-sm gap-1.5 sm:gap-2 transition-colors text-muted-foreground hover:text-foreground data-[state=active]:text-white dark:data-[state=active]:text-white cursor-pointer"
          >
            <User className="size-3.5 sm:size-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            className="rounded-full px-3 sm:px-5 font-semibold text-xs sm:text-sm gap-1.5 sm:gap-2 transition-colors text-muted-foreground hover:text-foreground data-[state=active]:text-white dark:data-[state=active]:text-white cursor-pointer"
          >
            <Palette className="size-3.5 sm:size-4" />
            <span className="sm:hidden">Security</span>
            <span className="hidden sm:inline">Security & Themes</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-0 focus-visible:outline-none">
          <ProfileDetails
            user={currentUser}
            getSchoolUrl={getSchoolUrl}
          />
        </TabsContent>

        <TabsContent value="settings" className="mt-0 focus-visible:outline-none">
          <SecuritySettings
            theme={theme}
            setTheme={setTheme}
            onPasswordChange={handlePasswordChange}
            userRole={currentUser.role}
          />
        </TabsContent>
      </Tabs>

      <EditProfileDialog 
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        initials={initials}
        editName={editName}
        setEditName={setEditName}
        editPhone={editPhone}
        setEditPhone={setEditPhone}
        editAddress={editAddress}
        setEditAddress={setEditAddress}
        editAvatar={editAvatar}
        setEditAvatar={setEditAvatar}
        onFileChange={handleFileChange}
        onSave={handleSaveProfile}
        saving={savingProfile}
      />
    </div>
  );
}
