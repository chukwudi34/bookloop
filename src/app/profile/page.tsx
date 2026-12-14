"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  ChevronRight,
  ClipboardList,
  Edit3,
  Heart,
  HeartHandshake,
  HelpCircle,
  Info,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  Store,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { BottomSheet } from "@/components/modals/BottomSheet";
import { ConfirmDialog } from "@/components/modals/ConfirmDialog";
import { SafeImage } from "@/components/common/SafeImage";
import {
  ACADEMIC_SESSIONS,
  CLASS_LEVELS,
  NIGERIAN_CITIES,
  NIGERIAN_SCHOOLS,
} from "@/data/mock/bookloop-data";
import { ASSETS } from "@/lib/assets";
import { useBookLoop } from "@/lib/store";
import { formatNaira } from "@/lib/format";
import type { ClassLevel, NigerianCity } from "@/types";

export default function ProfilePage() {
  const router = useRouter();
  const {
    user,
    notifications,
    wishlistIds,
    updateUserProfile,
    addChildProfile,
    removeChildProfile,
    setAuthenticated,
    showToast,
  } = useBookLoop();

  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const [editOpen, setEditOpen] = useState(false);
  const [childrenOpen, setChildrenOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const [fullName, setFullName] = useState(user.fullName);
  const [handle, setHandle] = useState(user.handle);
  const [phone, setPhone] = useState(user.phone);
  const [location, setLocation] = useState<NigerianCity>(user.location);

  const [childName, setChildName] = useState("");
  const [childSchool, setChildSchool] = useState<string>(NIGERIAN_SCHOOLS[0]);
  const [childClass, setChildClass] = useState<ClassLevel>("Primary 5");

  const handleSaveProfile = () => {
    if (!fullName.trim()) {
      showToast("Name cannot be empty", "error");
      return;
    }
    updateUserProfile({
      fullName: fullName.trim(),
      handle: handle.trim() || "@chukwudi34",
      phone: phone.trim(),
      location,
    });
    setEditOpen(false);
  };

  const handleAddChild = () => {
    if (!childName.trim()) {
      showToast("Enter child's name", "error");
      return;
    }
    addChildProfile({
      name: childName.trim(),
      school: childSchool,
      classLevel: childClass,
      session: ACADEMIC_SESSIONS[0],
    });
    setChildName("");
  };

  const handleTopUp = () => {
    updateUserProfile({ walletBalance: user.walletBalance + 2500 });
    showToast("Demo wallet topped up +₦2,500");
  };

  return (
    <MobileShell showBottomNav bgClass="bg-[#FAF9FF]">
      <div className="px-4 pt-safe pb-6 space-y-5">
        {/* Centered Profile Header matching Screen 12 */}
        <section className="pt-6 flex flex-col items-center text-center">
          <SafeImage
            src={user.avatar}
            fallbackSrc={ASSETS.profiles.placeholder}
            alt={user.fullName}
            className="w-24 h-24 rounded-full object-cover border-4 border-[#EEE7FF] shadow-sm"
          />
          <h1 className="mt-3 text-xl font-extrabold text-[#17152B]">
            {user.fullName}
          </h1>
          <p className="text-xs font-medium text-[#77758A] mt-0.5">
            {user.handle}
          </p>

          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="mt-3.5 rounded-full bg-[#EEE7FF] px-5 py-2 text-xs font-bold text-[#6025C7] inline-flex items-center gap-1.5"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Profile
          </button>
        </section>

        {/* Primary Menu List matching Screen 12 */}
        <section className="rounded-3xl bg-white border border-[#E9E5F1] divide-y divide-[#E9E5F1] overflow-hidden shadow-2xs">
          <Link
            href="/library"
            className="px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF]"
          >
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-[#17152B]" />
              <span className="text-sm font-semibold text-[#17152B]">
                My Books &amp; Orders
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77758A]" />
          </Link>

          <button
            type="button"
            onClick={() => setWalletOpen(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF] text-left"
          >
            <div className="flex items-center gap-3">
              <Wallet className="w-5 h-5 text-[#17152B]" />
              <span className="text-sm font-semibold text-[#17152B]">
                My Wallet
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold text-[#17152B]">
                {formatNaira(user.walletBalance)}
              </span>
              <ChevronRight className="w-4 h-4 text-[#77758A]" />
            </div>
          </button>

          <Link
            href="/notifications"
            className="px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF]"
          >
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-[#17152B]" />
              <span className="text-sm font-semibold text-[#17152B]">
                Notifications
              </span>
            </div>
            <div className="flex items-center gap-2">
              {unreadNotifs > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#D94848] text-white text-[11px] font-bold flex items-center justify-center">
                  {unreadNotifs}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-[#77758A]" />
            </div>
          </Link>

          <Link
            href="/settings"
            className="px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF]"
          >
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-[#17152B]" />
              <span className="text-sm font-semibold text-[#17152B]">
                Settings
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77758A]" />
          </Link>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF] text-left"
          >
            <div className="flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-[#17152B]" />
              <span className="text-sm font-semibold text-[#17152B]">
                Help &amp; Support
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77758A]" />
          </button>

          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF] text-left"
          >
            <div className="flex items-center gap-3">
              <Info className="w-5 h-5 text-[#17152B]" />
              <span className="text-sm font-semibold text-[#17152B]">
                About Buk2Buk
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77758A]" />
          </button>
        </section>

        {/* Family, Marketplace & Account Quick Links */}
        <section className="rounded-3xl bg-white border border-[#E9E5F1] divide-y divide-[#E9E5F1] overflow-hidden shadow-2xs">
          <button
            type="button"
            onClick={() => setChildrenOpen(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF] text-left"
          >
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-[#6025C7]" />
              <div>
                <p className="text-sm font-semibold text-[#17152B]">
                  Manage Children &amp; Schools
                </p>
                <p className="text-[11px] text-[#77758A]">
                  {user.children.length} learners configured
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77758A]" />
          </button>

          <Link
            href="/wishlist"
            className="px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF]"
          >
            <div className="flex items-center gap-3">
              <Heart className="w-5 h-5 text-[#D94848]" />
              <span className="text-sm font-semibold text-[#17152B]">
                Saved Books ({wishlistIds.length})
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77758A]" />
          </Link>

          <Link
            href="/orders"
            className="px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF]"
          >
            <div className="flex items-center gap-3">
              <ClipboardList className="w-5 h-5 text-[#6025C7]" />
              <span className="text-sm font-semibold text-[#17152B]">
                Order History
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77758A]" />
          </Link>

          <Link
            href="/seller/orders"
            className="px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF]"
          >
            <div className="flex items-center gap-3">
              <Store className="w-5 h-5 text-[#6025C7]" />
              <div>
                <p className="text-sm font-semibold text-[#17152B]">
                  Seller Orders
                </p>
                <p className="text-[11px] text-[#77758A]">
                  Handover codes and payouts
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77758A]" />
          </Link>

          <Link
            href="/exchange"
            className="px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF]"
          >
            <div className="flex items-center gap-3">
              <RefreshCw className="w-5 h-5 text-[#16A36A]" />
              <span className="text-sm font-semibold text-[#17152B]">
                My Exchanges
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77758A]" />
          </Link>

          <Link
            href="/donations"
            className="px-4 py-3.5 flex items-center justify-between hover:bg-[#FAF9FF]"
          >
            <div className="flex items-center gap-3">
              <HeartHandshake className="w-5 h-5 text-[#16A36A]" />
              <span className="text-sm font-semibold text-[#17152B]">
                My Donations
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77758A]" />
          </Link>

          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#FFF5F5] text-left"
          >
            <div className="flex items-center gap-3 text-[#D94848]">
              <LogOut className="w-5 h-5" />
              <span className="text-sm font-bold">Logout</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#D94848]" />
          </button>
        </section>
      </div>

      {/* Edit Profile Sheet */}
      <BottomSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Profile"
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[#E9E5F1] bg-[#FAF9FF] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Username</label>
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="w-full rounded-xl border border-[#E9E5F1] bg-[#FAF9FF] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[#E9E5F1] bg-[#FAF9FF] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">City</label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value as NigerianCity)}
              className="w-full rounded-xl border border-[#E9E5F1] bg-[#FAF9FF] px-3.5 py-2.5 text-sm"
            >
              {NIGERIAN_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleSaveProfile}
            className="w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white"
          >
            Save Changes
          </button>
        </div>
      </BottomSheet>

      {/* Manage Children Sheet */}
      <BottomSheet
        open={childrenOpen}
        onClose={() => setChildrenOpen(false)}
        title="Manage Children & Schools"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            {user.children.map((child) => (
              <div
                key={child.id}
                className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] p-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-[#17152B]">
                    {child.name}
                  </p>
                  <p className="text-[11px] text-[#77758A]">
                    {child.classLevel} · {child.school}
                  </p>
                </div>
                {user.children.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeChildProfile(child.id)}
                    className="p-1.5 text-[#77758A] hover:text-[#D94848]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#E9E5F1] p-3.5 space-y-2.5">
            <p className="text-xs font-bold text-[#17152B]">Add Child</p>
            <input
              type="text"
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              placeholder="Child's name"
              className="w-full rounded-xl border border-[#E9E5F1] px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={childSchool}
                onChange={(e) => setChildSchool(e.target.value)}
                className="rounded-xl border border-[#E9E5F1] px-2.5 py-2 text-xs"
              >
                {NIGERIAN_SCHOOLS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={childClass}
                onChange={(e) => setChildClass(e.target.value as ClassLevel)}
                className="rounded-xl border border-[#E9E5F1] px-2.5 py-2 text-xs"
              >
                {CLASS_LEVELS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleAddChild}
              className="w-full rounded-full bg-[#6025C7] py-2.5 text-xs font-bold text-white flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Child Profile
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* Wallet Sheet */}
      <BottomSheet
        open={walletOpen}
        onClose={() => setWalletOpen(false)}
        title="My Wallet (Demo)"
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-r from-[#6025C7] to-[#43158F] p-5 text-white">
            <p className="text-xs text-[#EEE7FF]">Available Balance</p>
            <p className="text-3xl font-extrabold mt-1">
              {formatNaira(user.walletBalance)}
            </p>
            <p className="text-[11px] text-[#EEE7FF]/80 mt-2">
              Earned from sold textbooks at Greenwood Primary School
            </p>
          </div>
          <button
            type="button"
            onClick={handleTopUp}
            className="w-full rounded-full bg-[#16A36A] py-3 text-xs font-bold text-white"
          >
            Simulate +₦2,500 Book Sale Credit
          </button>
        </div>
      </BottomSheet>

      {/* Help Sheet */}
      <BottomSheet
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Help & Support"
      >
        <div className="space-y-3 text-xs text-[#17152B]">
          <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] p-3.5">
            <p className="font-bold">Safe School Gate Pickups</p>
            <p className="text-[#77758A] mt-1">
              Always inspect textbook edition and pages at school or community
              pickup points before completing exchanges.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] p-3.5">
            <p className="font-bold">Support Desk (Demo)</p>
            <p className="text-[#77758A] mt-1">
              support@bookloop.ng · Mon–Sat 8:00 AM – 6:00 PM WAT
            </p>
          </div>
        </div>
      </BottomSheet>

      {/* About Buk2Buk Sheet */}
      <BottomSheet
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title="About Buk2Buk"
      >
        <div className="text-center space-y-3 py-2">
          <img
            src={ASSETS.branding.logo}
            alt="Buk2Buk"
            className="h-12 mx-auto object-contain"
          />
          <p className="text-xs text-[#77758A] leading-relaxed">
            Give Books Another Chance. Save Money. Support Another Learner.
            Built as an installable mobile-first PWA for school textbook reuse.
          </p>
          <p className="text-[11px] font-semibold text-[#6025C7]">
            Demonstration Frontend Build v1.0
          </p>
        </div>
      </BottomSheet>

      <ConfirmDialog
        open={logoutOpen}
        title="Sign out of Buk2Buk?"
        description="You can sign back in anytime. Your local demo library remains saved on this device."
        confirmLabel="Logout"
        danger
        onCancel={() => setLogoutOpen(false)}
        onConfirm={() => {
          setAuthenticated(false);
          setLogoutOpen(false);
          router.push("/auth");
        }}
      />
    </MobileShell>
  );
}
