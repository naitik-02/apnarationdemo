"use client";
import React from "react";
import { Mail, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

const HelpCenter = () => {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 text-center">
        
        {/* Heading */}
        <h1 className="text-4xl font-semibold text-gray-900">
          Help Center
        </h1>
        <p className="mt-3 text-gray-600">
          Need assistance? Choose one of the support options below.
        </p>

        {/* Cards */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">

          {/* Email */}
          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-xl transition transform hover:-translate-y-2">
            <div className="w-16 h-16 mx-auto rounded-full bg-indigo-600 flex items-center justify-center text-white">
              <Mail size={28} />
            </div>
            <h3 className="mt-6 text-xl font-medium text-gray-900">
              Email Support
            </h3>
            <p className="mt-2 text-gray-600 text-sm">
              Contact us via email and we’ll respond within 24 hours.
            </p>
            <a
              href="mailto:singhnaitik900@gmail.com"
              className="inline-block mt-5 px-6 py-2.5 rounded-full bg-gray-900 text-white text-sm hover:bg-gray-800 transition"
            >
              Send Email
            </a>
          </div>

          {/* WhatsApp */}
          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-xl transition transform hover:-translate-y-2">
            <div className="w-16 h-16 mx-auto rounded-full bg-green-500 flex items-center justify-center text-white">
              <FaWhatsapp size={30} />
            </div>
            <h3 className="mt-6 text-xl font-medium text-gray-900">
              WhatsApp Chat
            </h3>
            <p className="mt-2 text-gray-600 text-sm">
              Chat directly with us on WhatsApp for instant support.
            </p>
            <a
              href="https://wa.me/918210958314"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-5 px-6 py-2.5 rounded-full bg-gray-900 text-white text-sm hover:bg-gray-800 transition"
            >
              Chat on WhatsApp
            </a>
          </div>

          {/* Phone */}
          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-xl transition transform hover:-translate-y-2">
            <div className="w-16 h-16 mx-auto rounded-full bg-orange-500 flex items-center justify-center text-white">
              <Phone size={26} />
            </div>
            <h3 className="mt-6 text-xl font-medium text-gray-900">
              Call Support
            </h3>
            <p className="mt-2 text-gray-600 text-sm">
              Speak directly with our support executive.
            </p>
            <a
              href="tel:+918210958314"
              className="inline-block mt-5 px-6 py-2.5 rounded-full bg-gray-900 text-white text-sm hover:bg-gray-800 transition"
            >
              Call Now
            </a>
          </div>

        </div>
      </div>
    </section>
  );
};

export default HelpCenter;
