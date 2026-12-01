"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  MapPin,
  Sparkles,
  Upload,
} from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import { ConditionBadge } from "@/components/books/ConditionBadge";
import { PriceDisplay } from "@/components/books/PriceDisplay";
import {
  CLASS_LEVELS,
  NIGERIAN_CITIES,
  NIGERIAN_SCHOOLS,
  SUBJECTS,
} from "@/data/mock/bookloop-data";
import { ASSETS } from "@/lib/assets";
import { useBookLoop } from "@/lib/store";
import { formatNaira } from "@/lib/format";
import type {
  BookCondition,
  ClassLevel,
  ListingMode,
  NigerianCity,
  SubjectName,
} from "@/types";

const PRESET_PHOTOS = [
  { label: "Mathematics P5", src: ASSETS.books.mathPrimary5 },
  { label: "English P5", src: ASSETS.books.englishPrimary5 },
  { label: "Basic Science P5", src: ASSETS.books.sciencePrimary5 },
  { label: "Social Studies P5", src: ASSETS.books.socialStudiesPrimary5 },
  { label: "Mathematics P6", src: ASSETS.books.mathPrimary6 },
  { label: "Basic Tech JSS 2", src: ASSETS.books.basicTechJss2 },
];

const STEP_TITLES = [
  "Upload Photographs",
  "Identify Textbook",
  "Class & Subject",
  "Select Condition",
  "Set Price",
  "Listing Preference",
  "Pickup Location",
  "Add Description",
  "Preview Listing",
  "Published!",
];

export default function SellBookPage() {
  const { publishListing, showToast } = useBookLoop();

  const [step, setStep] = useState(1);
  const [publishedId, setPublishedId] = useState<string | null>(null);

  const [photo, setPhoto] = useState<string>(ASSETS.books.mathPrimary5);
  const [title, setTitle] = useState("Mathematics Primary 5");
  const [author, setAuthor] = useState("Ngozi Adebayo & Team");
  const [publisher, setPublisher] = useState("Evans Modular Series");
  const [edition, setEdition] = useState("Revised NERDC Edition");
  const [isbn, setIsbn] = useState("978-978-026-412-9");
  const [classLevel, setClassLevel] = useState<ClassLevel>("Primary 5");
  const [subject, setSubject] = useState<SubjectName>("Mathematics");
  const [condition, setCondition] = useState<BookCondition>("Used");
  const [conditionDetail, setConditionDetail] = useState("Good Condition");
  const [price, setPrice] = useState("2500");
  const [originalPrice, setOriginalPrice] = useState("4000");
  const [listingMode, setListingMode] = useState<ListingMode>("Sale");
  const [location, setLocation] = useState<NigerianCity>("Ijebu Ode");
  const [school, setSchool] = useState<string>(NIGERIAN_SCHOOLS[0]);
  const [description, setDescription] = useState(
    "Very neat textbook used for one session. All pages intact with transparent protective cover."
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhoto(reader.result);
        showToast("Book photo added");
      }
    };
    reader.readAsDataURL(file);
  };

  const numericPrice =
    listingMode === "Donate" ? 0 : Math.max(0, Number(price) || 0);
  const numericOriginal = Math.max(numericPrice, Number(originalPrice) || 4000);

  const handleNext = async () => {
    if (step === 2 && !title.trim()) {
      showToast("Please enter the textbook title", "error");
      return;
    }
    if (step === 5 && listingMode !== "Donate" && numericPrice <= 0) {
      showToast("Enter a valid selling price in Naira", "error");
      return;
    }
    if (step === 9) {
      const created = await publishListing({
        title: title.trim(),
        author: author.trim() || "Nigerian Curriculum Authors",
        publisher: publisher.trim() || "School Press",
        edition: edition.trim() || "Current Edition",
        isbn: isbn.trim() || "978-978-000-001-1",
        classLevel,
        subject,
        school,
        location,
        condition,
        conditionDetail,
        listingMode,
        price: numericPrice,
        originalPrice: numericOriginal,
        coverImage: photo,
        gallery: [photo],
        description: description.trim() || "Clean educational textbook.",
        status: "Available",
      });
      if (!created) return;
      setPublishedId(created.id);
      setStep(10);
      return;
    }
    setStep((s) => Math.min(10, s + 1));
  };

  return (
    <MobileShell bgClass="bg-[#FAF9FF]">
      <HeaderBar
        title={step < 10 ? "Sell a Book" : "Listing Live"}
        showBack={step < 10}
      />

      <div className="flex-1 flex flex-col px-4 pt-3 pb-8">
        {/* Step Progress Header */}
        {step < 10 && (
          <div className="mb-5">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-[#6025C7]">
                Step {step} of 9
              </span>
              <span className="font-semibold text-[#77758A]">
                {STEP_TITLES[step - 1]}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EEE7FF] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#6025C7] to-[#16A36A] rounded-full transition-all duration-300"
                style={{ width: `${(step / 9) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Step 1: Upload Book Photographs */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#17152B]">
              Upload textbook photos
            </h2>
            <p className="text-xs text-[#77758A]">
              Clear front-cover photos help parents verify the edition quickly.
            </p>

            <div className="rounded-3xl bg-white border border-[#E9E5F1] p-3">
              <img
                src={photo}
                alt="Selected book cover"
                className="w-full aspect-[4/3] object-cover rounded-2xl bg-[#F5F1FF]"
              />
            </div>

            <label className="w-full rounded-2xl border-2 border-dashed border-[#6025C7]/40 bg-[#F5F1FF] py-3.5 px-4 flex items-center justify-center gap-2 text-xs font-bold text-[#6025C7] cursor-pointer">
              <Camera className="w-4 h-4" />
              <span>Upload Photo from Device</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <div>
              <p className="text-[11px] font-bold text-[#77758A] mb-2">
                Or pick a sample cover photo:
              </p>
              <div className="grid grid-cols-3 gap-2">
                {PRESET_PHOTOS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setPhoto(preset.src)}
                    className={`rounded-xl border p-1 bg-white transition-all ${
                      photo === preset.src
                        ? "border-[#6025C7] ring-2 ring-[#6025C7]/20"
                        : "border-[#E9E5F1]"
                    }`}
                  >
                    <img
                      src={preset.src}
                      alt={preset.label}
                      className="w-full aspect-square object-cover rounded-lg"
                    />
                    <span className="block mt-1 text-[10px] font-semibold text-[#17152B] truncate">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Identify Textbook */}
        {step === 2 && (
          <div className="space-y-3.5">
            <h2 className="text-lg font-extrabold text-[#17152B]">
              Identify textbook
            </h2>
            <div>
              <label className="block text-xs font-bold text-[#17152B] mb-1">
                Textbook Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Mathematics Primary 5"
                className="w-full rounded-2xl bg-white border border-[#E9E5F1] px-4 py-3 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17152B] mb-1">
                Author(s)
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#E9E5F1] px-4 py-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#17152B] mb-1">
                  Publisher
                </label>
                <input
                  type="text"
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#E9E5F1] px-3.5 py-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#17152B] mb-1">
                  ISBN (Optional)
                </label>
                <input
                  type="text"
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#E9E5F1] px-3.5 py-3 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17152B] mb-1">
                Edition
              </label>
              <input
                type="text"
                value={edition}
                onChange={(e) => setEdition(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#E9E5F1] px-4 py-3 text-xs"
              />
            </div>
          </div>
        )}

        {/* Step 3: Select Class & Subject */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#17152B]">
              Select class &amp; subject
            </h2>
            <div>
              <p className="text-xs font-bold text-[#17152B] mb-2">Class Level</p>
              <div className="grid grid-cols-3 gap-2">
                {CLASS_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setClassLevel(lvl)}
                    className={`rounded-xl border py-2.5 text-xs font-bold ${
                      classLevel === lvl
                        ? "border-[#6025C7] bg-[#6025C7] text-white"
                        : "border-[#E9E5F1] bg-white text-[#17152B]"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-[#17152B] mb-2">Subject</p>
              <div className="grid grid-cols-2 gap-2">
                {SUBJECTS.map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setSubject(subj)}
                    className={`rounded-xl border py-2.5 px-3 text-xs font-bold text-left ${
                      subject === subj
                        ? "border-[#6025C7] bg-[#F5F1FF] text-[#6025C7]"
                        : "border-[#E9E5F1] bg-white text-[#17152B]"
                    }`}
                  >
                    {subj}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Select Condition */}
        {step === 4 && (
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#17152B]">
              Book condition
            </h2>
            {(
              [
                ["New", "Brand new, unused copy"],
                ["Like New", "Clean cover, zero markings inside"],
                ["Good", "Intact binding, light pencil notes"],
                ["Used", "Gently used for one school session"],
                ["Fair", "Visible wear, all pages complete"],
              ] as const
            ).map(([cond, desc]) => (
              <button
                key={cond}
                type="button"
                onClick={() => {
                  setCondition(cond);
                  setConditionDetail(`${cond} Condition`);
                }}
                className={`w-full rounded-2xl border p-4 text-left flex items-center justify-between ${
                  condition === cond
                    ? "border-[#6025C7] bg-[#F5F1FF]"
                    : "border-[#E9E5F1] bg-white"
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-[#17152B]">{cond}</p>
                  <p className="text-xs text-[#77758A] mt-0.5">{desc}</p>
                </div>
                {condition === cond && (
                  <Check className="w-5 h-5 text-[#6025C7]" />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Step 5: Enter Price */}
        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#17152B]">
              Set your price (NGN)
            </h2>
            <p className="text-xs text-[#77758A]">
              Books priced 30%–50% below bookstore retail sell 3× faster.
            </p>
            <div>
              <label className="block text-xs font-bold text-[#17152B] mb-1">
                Selling Price (₦)
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#E9E5F1] px-4 py-3.5 text-lg font-extrabold text-[#6025C7]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17152B] mb-1">
                Original Bookstore Price (₦)
              </label>
              <input
                type="number"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#E9E5F1] px-4 py-3 text-sm font-semibold text-[#77758A]"
              />
            </div>
            <div className="rounded-2xl bg-[#DCFCE7] p-3.5 text-xs font-semibold text-[#16A36A]">
              Buyers save{" "}
              {formatNaira(Math.max(0, numericOriginal - Number(price || 0)))}!
            </div>
          </div>
        )}

        {/* Step 6: Sale, Exchange or Donation Preference */}
        {step === 6 && (
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#17152B]">
              How would you like to share?
            </h2>
            {(
              [
                [
                  "Sale",
                  "Sell for Cash",
                  "Receive instant payout to your BookLoop Wallet",
                ],
                [
                  "Exchange",
                  "Exchange with Another Parent",
                  "Swap for a higher class textbook in your school",
                ],
                [
                  "Donate",
                  "Donate for Free",
                  "Support a learner in your local school community",
                ],
              ] as const
            ).map(([mode, label, desc]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setListingMode(mode)}
                className={`w-full rounded-2xl border p-4 text-left flex items-center justify-between ${
                  listingMode === mode
                    ? "border-[#6025C7] bg-[#F5F1FF]"
                    : "border-[#E9E5F1] bg-white"
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-[#17152B]">{label}</p>
                  <p className="text-xs text-[#77758A] mt-0.5">{desc}</p>
                </div>
                {listingMode === mode && (
                  <Check className="w-5 h-5 text-[#6025C7]" />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Step 7: Pickup Location */}
        {step === 7 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#17152B]">
              Select pickup location
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {NIGERIAN_CITIES.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setLocation(city)}
                  className={`rounded-2xl border p-3.5 text-left flex items-center gap-2 ${
                    location === city
                      ? "border-[#6025C7] bg-[#F5F1FF] text-[#6025C7]"
                      : "border-[#E9E5F1] bg-white text-[#17152B]"
                  }`}
                >
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-bold">{city}</span>
                </button>
              ))}
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17152B] mb-1.5">
                Preferred School Pickup Point
              </label>
              <select
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#E9E5F1] px-4 py-3 text-xs font-bold text-[#17152B]"
              >
                {NIGERIAN_SCHOOLS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Step 8: Add Description */}
        {step === 8 && (
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#17152B]">
              Add a short description
            </h2>
            <p className="text-xs text-[#77758A]">
              Mention cover wear, workbook status, or best pickup hours.
            </p>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-2xl bg-white border border-[#E9E5F1] p-4 text-sm text-[#17152B] focus:outline-none focus:border-[#6025C7]"
            />
          </div>
        )}

        {/* Step 9: Preview Listing */}
        {step === 9 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#17152B]">
              Preview your listing
            </h2>
            <div className="rounded-3xl bg-white border border-[#E9E5F1] p-4 space-y-3 shadow-xs">
              <img
                src={photo}
                alt={title}
                className="w-full aspect-[4/3] object-cover rounded-2xl"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#6025C7] bg-[#F5F1FF] px-2.5 py-0.5 rounded-full">
                  {classLevel} · {subject}
                </span>
                <ConditionBadge
                  condition={condition}
                  mode={listingMode}
                  withDot
                />
              </div>
              <h3 className="text-lg font-extrabold text-[#17152B]">{title}</h3>
              <PriceDisplay
                price={numericPrice}
                originalPrice={numericOriginal}
                showDiscount
              />
              <p className="text-xs text-[#77758A] leading-relaxed">
                {description}
              </p>
              <p className="text-xs font-semibold text-[#17152B] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#6025C7]" />
                {school}, {location}
              </p>
            </div>
          </div>
        )}

        {/* Step 10: Published Success */}
        {step === 10 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
            <div className="w-20 h-20 rounded-full bg-[#16A36A] text-white flex items-center justify-center shadow-lg mb-5">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#17152B]">
              Textbook Published!
            </h2>
            <p className="mt-2 text-xs text-[#77758A] max-w-[260px] leading-relaxed">
              <span className="font-bold text-[#17152B]">{title}</span> is now
              visible to parents in {location}.
            </p>
            <div className="mt-6 w-full space-y-2.5">
              {publishedId && (
                <Link
                  href={`/books/${publishedId}`}
                  className="w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  View Live Listing
                </Link>
              )}
              <Link
                href="/library"
                className="w-full rounded-full border border-[#6025C7] py-3.5 text-sm font-bold text-[#6025C7] block"
              >
                Go to My Books
              </Link>
            </div>
          </div>
        )}

        {/* Wizard Controls */}
        {step < 10 && (
          <div className="mt-auto pt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="rounded-full border border-[#E9E5F1] bg-white py-3.5 text-xs font-bold text-[#17152B] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] py-3.5 text-xs font-bold text-white shadow-[0_8px_20px_rgba(96,37,199,0.28)] flex items-center justify-center gap-1.5"
            >
              <span>{step === 9 ? "Publish Listing" : "Continue"}</span>
              {step === 9 ? (
                <Upload className="w-3.5 h-3.5" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        )}
      </div>
    </MobileShell>
  );
}
