import React, { useState, useEffect } from "react";
import DefaultLayout from "@/layout/DefaultLayout";
import axiosInstance from "@/utils/axiosInstance";
import { useAuth } from "@/context/AuthContext";

const TalentPage = () => {
  const [firstName, setFirstName] = useState("User");
  const { user: authUser, isLoadingAuth } = useAuth();

  useEffect(() => {
    const fetchUserData = async () => {
      if (isLoadingAuth || !authUser) {
        return;
      }

      try {
        const response = await axiosInstance.get(
          `/job-seeker/${authUser.userId}`
        );

        if (response.data && response.data.first_name) {
          setFirstName(response.data.first_name);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, [authUser, isLoadingAuth]);

  const getGreeting = () => {
    const currentHour = new Date().getHours();
    if (currentHour < 12) {
      return "Good morning";
    } else if (currentHour < 18) {
      return "Good afternoon";
    } else {
      return "Good evening";
    }
  };

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <DefaultLayout>
      <div className="bg-white min-h-screen font-sans p-8 md:p-12">
        <div className="max-w-6xl mx-auto">
          <header className="mb-10">
            <p className="text-md text-gray-200">{currentDate}</p>
            <h1 className="text-3xl font-bold text-gray-900 mt-1">
              {getGreeting()}, {firstName}
            </h1>
          </header>

          <main>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Recent Applications
              </h2>
              <a
                href="/talent/applications"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                See all &gt;
              </a>
            </div>

            <div className="text-center py-16 text-gray-400">
              <p className="text-lg">No applications yet.</p>
              <p className="text-sm mt-1">
                Start applying to jobs to see them here.
              </p>
            </div>
          </main>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default TalentPage;
