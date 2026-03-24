"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { useFaqContext } from "@/context/faq";
import Loading from "@/components/loading";

const FAQPage = () => {
  const [activeTab, setActiveTab] = useState("");
  const [openQuestions, setOpenQuestions] = useState({});
  const { fetchFaqs, faqs, loading } = useFaqContext();

  useEffect(() => {
    fetchFaqs();
  }, []);

  useEffect(() => {
    if (faqs && faqs.length > 0) {
      const availableCategories = [
        ...new Set(
          faqs
            .filter((item) => item.status === "active")
            .map((item) => item.type)
        ),
      ];
      if (availableCategories.length > 0 && !activeTab) {
        setActiveTab(availableCategories[0]);
      }
    }
  }, [faqs, activeTab]);

  const categoryMap = {
    "shopping-and-delivery": "Shopping & Delivery",
    "returns-and-refunds": "Returns & Refunds",
    "payment-and-billing": "Payment & Billing",
    "account-and-profile": "Account & Profile",
    "products-and-orders": "Products & Orders",
  };

  const categories = [
    ...new Set(
      faqs
        ?.filter((item) => item.status === "active")
        .map((item) => item.type) || []
    ),
  ];

  const getCategoryDisplayName = (type) =>
    categoryMap[type] ||
    type
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const toggleQuestion = (questionId) => {
    setOpenQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const filteredQuestions =
    faqs?.filter(
      (item) => item.type === activeTab && item.status === "active"
    ) || [];

  if (loading) return <Loading />;

  return (
    <div className=" bg-gray-50  pb-4">
      <div className="max-w-4xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-base text-gray-600 max-w-2xl mx-auto">
            Find clear answers to common questions about our services.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="mb-10">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveTab(category)}
                className={`px-5 py-2.5 rounded-lg text-sm font-medium border transition ${
                  activeTab === category
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"
                }`}
              >
                {getCategoryDisplayName(category)}
              </button>
            ))}
          </div>
        </div>

        {/* Questions Section */}
        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              {getCategoryDisplayName(activeTab)}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {filteredQuestions.length}{" "}
              {filteredQuestions.length === 1 ? "question" : "questions"}
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {filteredQuestions.length > 0 ? (
              filteredQuestions.map((faq) => (
                <div key={faq._id} className="group">
                  <button
                    onClick={() => toggleQuestion(faq._id)}
                    className="w-full px-8 py-5 text-left hover:bg-gray-50 transition"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-gray-900 text-base pr-4">
                        {faq.question}
                      </h3>
                      <div
                        className={`p-1.5 rounded-full transition-transform duration-200 ${
                          openQuestions[faq._id]
                            ? "rotate-180 text-gray-700"
                            : "text-gray-500"
                        }`}
                      >
                        <ChevronDown size={18} />
                      </div>
                    </div>
                  </button>

                  {openQuestions[faq._id] && (
                    <div className="px-8 pb-5 bg-gray-50">
                      <div className="border-l-2 border-gray-900 pl-4 text-gray-700 text-sm leading-relaxed">
                        {faq.answer}
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="p-16 text-center">
                <HelpCircle
                  size={48}
                  className="mx-auto text-gray-300 mb-4"
                />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No questions found
                </h3>
                <p className="text-sm text-gray-500">
                  Try selecting a different category
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;
