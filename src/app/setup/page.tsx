"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronLeft,
  GraduationCap,
  MapPin,
  Plus,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import {
  ACADEMIC_SESSIONS,
  CLASS_LEVELS,
  NIGERIAN_CITIES,
  NIGERIAN_SCHOOLS,
} from "@/data/mock/bookloop-data";
import { useBookLoop } from "@/lib/store";
import type { ChildProfile, ClassLevel, NigerianCity } from "@/types";

export default function SetupProfilePage() {
  const router = useRouter();
  const { user, updateUserProfile, addChildProfile, removeChildProfile, showToast } =
    useBookLoop();

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState(user.fullName);
  const [location, setLocation] = useState<NigerianCity>(user.location);
  const [childName, setChildName] = useState<string>(
    user.children[0]?.name ?? ""
  );
  const [school, setSchool] = useState<string>(
    user.children[0]?.school || NIGERIAN_SCHOOLS[0]
  );
  const [classLevel, setClassLevel] = useState<ClassLevel>(
    user.children[0]?.classLevel || "Primary 5"
  );
  const [session, setSession] = useState<string>(ACADEMIC_SESSIONS[0]);

  const [extraChildName, setExtraChildName] = useState("");
  const [extraChildSchool, setExtraChildSchool] = useState<string>(
    NIGERIAN_SCHOOLS[0]
  );
  const [extraChildClass, setExtraChildClass] = useState<ClassLevel>("JSS 1");

  const handleContinue = () => {
    if (step === 1) {
      if (!fullName.trim()) {
        showToast("Please enter your full name", "error");
        return;
      }
      if (user.children.length === 0 && !childName.trim()) {
        showToast("Add your child's name to continue", "error");
        return;
      }
      updateUserProfile({ fullName: fullName.trim() });
      setStep(2);
      return;
    }

    if (step === 2) {
      updateUserProfile({ location });
      setStep(3);
      return;
    }

    if (step === 3) {
      if (user.children.length === 0) {
        // The first child is only created from what the parent typed here.
        addChildProfile({
          name: childName.trim(),
          school,
          classLevel,
          session,
        });
      } else {
        const updatedChildren: ChildProfile[] = user.children.map((c, idx) =>
          idx === 0 ? { ...c, school, classLevel, session } : c
        );
        updateUserProfile({ children: updatedChildren });
      }
      setStep(4);
      return;
    }

    showToast("Profile personalized!");
    router.push("/home");
  };

  const handleAddExtraChild = () => {
    if (!extraChildName.trim()) {
      showToast("Enter your child's first name", "error");
      return;
    }
    addChildProfile({
      name: extraChildName.trim(),
      school: extraChildSchool,
      classLevel: extraChildClass,
      session,
    });
    setExtraChildName("");
  };

  return (
    <MobileShell bgClass="bg-white">
      <div className="flex-1 flex flex-col px-6 pt-safe pb-8">
        {/* Top Back + 4-Segment Progress Bar matching Screen 4 */}
        <div className="pt-3 pb-6 flex items-center gap-4">
          <button
            type="button"
            onClick={() => (step > 1 ? setStep(step - 1) : router.back())}
            aria-label="Back"
            className="w-9 h-9 rounded-full bg-[#FAF9FF] border border-[#E9E5F1] flex items-center justify-center text-[#17152B] shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((seg) => (
              <div
                key={seg}
                className={`h-1.5 rounded-full transition-colors ${
                  seg <= step ? "bg-[#6025C7]" : "bg-[#E9E5F1]"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step 1: Screen 4 Exact Layout (Tell us about you) */}
        {step === 1 && (
          <div className="flex-1 flex flex-col">
            <h1 className="text-[26px] font-extrabold text-[#17152B] tracking-tight">
              Tell us about you
            </h1>
            <p className="mt-1.5 text-sm text-[#77758A]">
              Help us personalize your experience.
            </p>

            <div className="mt-6 space-y-4">
              <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] px-4 py-3 flex items-center gap-3">
                <User className="w-5 h-5 text-[#77758A] shrink-0" />
                <div className="flex-1 min-w-0">
                  <label className="block text-[11px] font-semibold text-[#77758A]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Chukwudi Nwafor"
                    className="w-full bg-transparent text-sm font-bold text-[#17152B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] px-4 py-3 flex items-center gap-3">
                <Users className="w-5 h-5 text-[#77758A] shrink-0" />
                <div className="flex-1 min-w-0">
                  <label className="block text-[11px] font-semibold text-[#77758A]">
                    Child&apos;s Name
                  </label>
                  <input
                    type="text"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="e.g. Adaora Nwafor"
                    className="w-full bg-transparent text-sm font-bold text-[#17152B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] px-4 py-3 flex items-center gap-3 relative">
                <GraduationCap className="w-5 h-5 text-[#77758A] shrink-0" />
                <div className="flex-1 min-w-0">
                  <label className="block text-[11px] font-semibold text-[#77758A]">
                    Select School
                  </label>
                  <select
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-[#17152B] appearance-none focus:outline-none pr-6"
                  >
                    {NIGERIAN_SCHOOLS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <ChevronDown className="w-4 h-4 text-[#77758A] pointer-events-none" />
              </div>

              <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] px-4 py-3 flex items-center gap-3 relative">
                <Users className="w-5 h-5 text-[#77758A] shrink-0" />
                <div className="flex-1 min-w-0">
                  <label className="block text-[11px] font-semibold text-[#77758A]">
                    Child&apos;s Class
                  </label>
                  <select
                    value={classLevel}
                    onChange={(e) => setClassLevel(e.target.value as ClassLevel)}
                    className="w-full bg-transparent text-sm font-bold text-[#17152B] appearance-none focus:outline-none pr-6"
                  >
                    {CLASS_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
                <ChevronDown className="w-4 h-4 text-[#77758A] pointer-events-none" />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Location Selection */}
        {step === 2 && (
          <div className="flex-1 flex flex-col">
            <h1 className="text-[24px] font-extrabold text-[#17152B]">
              Select your city
            </h1>
            <p className="mt-1.5 text-sm text-[#77758A]">
              We&apos;ll show nearby textbooks and pickup points.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {NIGERIAN_CITIES.map((city) => {
                const selected = city === location;
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setLocation(city)}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      selected
                        ? "border-[#6025C7] bg-[#F5F1FF] shadow-sm"
                        : "border-[#E9E5F1] bg-white"
                    }`}
                  >
                    <MapPin
                      className={`w-5 h-5 mb-2 ${
                        selected ? "text-[#6025C7]" : "text-[#77758A]"
                      }`}
                    />
                    <p className="text-sm font-bold text-[#17152B]">{city}</p>
                    <p className="text-[11px] text-[#77758A] mt-0.5">
                      Nigeria
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: Academic Session & Confirmation */}
        {step === 3 && (
          <div className="flex-1 flex flex-col">
            <h1 className="text-[24px] font-extrabold text-[#17152B]">
              Academic session
            </h1>
            <p className="mt-1.5 text-sm text-[#77758A]">
              Match the exact booklist edition for your child&apos;s term.
            </p>

            <div className="mt-6 space-y-3">
              {ACADEMIC_SESSIONS.map((item) => {
                const selected = session === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSession(item)}
                    className={`w-full rounded-2xl border p-4 flex items-center justify-between ${
                      selected
                        ? "border-[#6025C7] bg-[#F5F1FF]"
                        : "border-[#E9E5F1] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-[#6025C7]" />
                      <span className="text-sm font-bold text-[#17152B]">
                        {item}
                      </span>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selected ? "border-[#6025C7]" : "border-[#D9D2EB]"
                      }`}
                    >
                      {selected && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#6025C7]" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 4: Add Another Child */}
        {step === 4 && (
          <div className="flex-1 flex flex-col">
            <h1 className="text-[24px] font-extrabold text-[#17152B]">
              Children&apos;s profiles
            </h1>
            <p className="mt-1.5 text-sm text-[#77758A]">
                {user.children.length === 0
                ? "Add at least one learner to get booklists and matches for their class."
                : "Add another learner to get tailored booklists per class."}
            </p>

            <div className="mt-5 space-y-2.5">
              {user.children.map((child) => (
                <div
                  key={child.id}
                  className="rounded-2xl bg-[#F5F1FF] border border-[#E9E5F1] p-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-bold text-[#17152B]">
                      {child.name}
                    </p>
                    <p className="text-xs text-[#77758A]">
                      {child.classLevel} · {child.school}
                    </p>
                  </div>
                  {user.children.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeChildProfile(child.id)}
                      aria-label={`Remove ${child.name}`}
                      className="p-2 text-[#77758A] hover:text-[#D94848]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-[#E9E5F1] bg-[#FAF9FF] p-4 space-y-3">
              <p className="text-xs font-bold text-[#17152B]">
                Add another child (optional)
              </p>
              <input
                type="text"
                value={extraChildName}
                onChange={(e) => setExtraChildName(e.target.value)}
                placeholder="Child's name (e.g., Adaora Nwafor)"
                className="w-full rounded-xl bg-white border border-[#E9E5F1] px-3.5 py-2.5 text-xs text-[#17152B]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={extraChildSchool}
                  onChange={(e) => setExtraChildSchool(e.target.value)}
                  className="rounded-xl bg-white border border-[#E9E5F1] px-3 py-2.5 text-xs text-[#17152B]"
                >
                  {NIGERIAN_SCHOOLS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  value={extraChildClass}
                  onChange={(e) =>
                    setExtraChildClass(e.target.value as ClassLevel)
                  }
                  className="rounded-xl bg-white border border-[#E9E5F1] px-3 py-2.5 text-xs text-[#17152B]"
                >
                  {CLASS_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleAddExtraChild}
                className="w-full rounded-full border border-[#6025C7] py-2.5 text-xs font-bold text-[#6025C7] flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Another Child
              </button>
            </div>
          </div>
        )}

        <div className="pt-6 space-y-2.5">
          <button
            type="button"
            onClick={handleContinue}
            className="w-full rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] py-4 text-sm font-bold text-white shadow-[0_10px_24px_rgba(96,37,199,0.3)] flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          >
            <span>{step === 4 ? "Finish Setup" : "Continue"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          {step > 1 && (
            <button
              type="button"
              onClick={() => router.push("/home")}
              className="w-full py-2 text-xs font-semibold text-[#77758A]"
            >
              Skip to Home
            </button>
          )}
        </div>
      </div>
    </MobileShell>
  );
}
