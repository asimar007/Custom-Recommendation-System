"use client";

import { useAction, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import Image from "next/image";
import VideoCard from "@/components/VideoCard";
import { PlayIcon } from "lucide-react";
import { use, useEffect, useState } from "react";
interface Video {
  _id: string;
  title: string;
  description: string;
  thumbnail: string;
}
import BounceLoader from "react-spinners/BounceLoader";
import { Header } from "@/components/Header";

const Page = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const video = useQuery(api.video.getVideo, {
    id: id as Id<"videos">,
  });

  const [videos, setVideos] = useState<Video[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState("");
  // Remove unused state since searchResults is not being used anywhere
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const vidSearch = useAction(api.video.similarVideos);

  const handleSearch = async () => {
    if (!search.trim()) {
      setIsSearching(false);
      setVideos([]);
      return;
    }
    setIsSearching(true);
    setIsLoading(true);
    try {
      const results = await vidSearch({ query: search });
      setVideos(results);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setSearch("");
    setIsSearching(false);
    setVideos([]);
  };

  useEffect(() => {
    if (video) {
      vidSearch({
        query: video?.title as string,
      }).then((res) => {
        setVideos(res);
      });
    }
  }, [video, vidSearch]);

  if (video === undefined) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <BounceLoader color="#f9f1f1" size={60} />
      </div>
    );
  }
  if (video === null) {
    return <div>Video not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Header
        search={search}
        isSearching={isSearching}
        isLoading={isLoading}
        onSearchChange={(value) => setSearch(value)}
        onSearch={handleSearch}
        onClear={handleClear}
      />

      {/* Page Content */}
      <div className="pt-32 px-4 flex flex-col lg:flex-row gap-6">
        {/* Left Side: Video Section */}
        <div className="relative w-full lg:w-2/3 mb-6 lg:mb-0">
          {/* Thumbnail Section */}
          <div className="relative mb-4">
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <PlayIcon className="w-12 h-12 text-white" />
            </div>
            <Image
              src={video.thumbnail}
              alt={video.title}
              width={1280}
              height={720}
              className="rounded-lg"
            />
          </div>

          {/* Video Title Section */}
          <div className="mt-4">
            <h1 className="text-3xl font-bold">{video.title}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {expanded
                ? video.description
                : `${video.description.slice(0, 100)}...`}{" "}
              {/* description */}
              <button
                className="text-blue-500 ml-1"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "Show Less" : "Read More"}
              </button>
            </p>
          </div>
        </div>

        {/* Right Side: Upcoming Video Section */}
        <div className="lg:w-1/3">
          <h2 className="text-xl font-bold mb-4">Upcoming Video</h2>
          <div>
            {videos === undefined && (
              <p className="text-sm text-muted-foreground">
                Loading related videos...
              </p>
            )}
            {videos
              // Results include the current video itself; hide it.
              .filter((related) => related._id !== id)
              .map((related) => (
                <VideoCard
                  key={related._id}
                  title={related.title}
                  description={related.description}
                  thumbnail={related.thumbnail}
                />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
