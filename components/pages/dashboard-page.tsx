"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/navbar";

import { FileList } from "@/components/dashboard/file-list";
import { ChatInterface } from "@/components/dashboard/chat-interface";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/components/providers/language-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { useRouter } from "next/navigation";
import { Upload, FileText, MessageCircle, Sparkles, Loader2 } from "lucide-react";
import { useFile } from "../providers/file-providers";
import { useToast } from "@/hooks/use-toast";
import { CommingFileType } from "../providers/file-providers";

export function DashboardPage() {
  const { t } = useLanguage();
  const { user, loading } = useAuth();
  const router = useRouter();
  const [files, setFiles] = useState<CommingFileType>();
  const [selectedFileId, setSelectedFileId] = useState<number>();
  const { test, gettingFiles, Commingfiles, uploadFile, deleteFile, readFile } =
    useFile();
  const { toast } = useToast();
  const [loadingGettingFile, setLoadingGettingFile] = useState(false);
  const [loadingUpload, setLoadingUpload] = useState(false);

  useEffect(() => {
    const access_token = localStorage.getItem("access_token");
    if (!access_token || !user) {
      localStorage.removeItem("access_token");
      router.push("/auth/signin");
    }
  }, [user, Commingfiles]);

  useEffect(() => {
    const access_token = localStorage.getItem("access_token");

    // If no token, go straight to login
    if (!access_token) {
      localStorage.removeItem("access_token");
      router.push("/auth/signin");
      return;
    }

    // If we already know the user is not logged in, go to login
    if (!loading && !user) {
      localStorage.removeItem("access_token");
      router.push("/auth/signin");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!selectedFileId) {
      return;
    }

    const openFile = async (id: number) => {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      const fileData = await readFile(id, token);
      if (fileData) {
        setFiles(fileData);
      }
    };

    openFile(selectedFileId);
  }, [selectedFileId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const token = localStorage.getItem("access_token");

    if (!file || !token) {
      toast({
        title: t("common.error"),
        description: "Missing file or token",
        variant: "destructive",
      });
      return;
    }

    setLoadingUpload(true);

    const success = await uploadFile(file, token);

    if (success) {
      toast({
        title: t("common.success"),
        description: "File uploaded successfully!",
      });
      await gettingFiles(token); // Refresh
    } else {
      toast({
        title: t("common.error"),
        description: "File upload failed!",
        variant: "destructive",
      });
    }

    e.target.value = ""; // reset input
    setLoadingUpload(false); // stop spinner
  };

  const handleFileDeleted = async (id: number) => {
    console.log("delete pressed");

    const access_token = localStorage.getItem("access_token");
    if (!access_token) {
      toast({
        title: "Error",
        description: "Access token missing",
        variant: "destructive",
      });
      return;
    }

    const success = await deleteFile(id, access_token);
    if (success) {
      toast({
        title: "Deleted",
        description: `The file was deleted successfully`,
      });

      await gettingFiles(access_token);
    } else {
      toast({
        title: "Error",
        description: `Failed to delete the file`,
        variant: "destructive",
      });
    }
  };

  const HandelGettingFiles = async () => {
    const access_token = localStorage.getItem("access_token");
    if (!access_token) {
      toast({
        title: t("common.error"),
        description: "Error getting the token",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoadingGettingFile(true);
      const success = await gettingFiles(access_token);
      if (success) {
        return;
      } else {
        toast({
          title: t("common.error"),
          description: "Error getting files",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: t("common.error"),
        description: "Error getting files!!",
        variant: "destructive",
      });
      localStorage.removeItem("access_token");
    }finally {
      setLoadingGettingFile(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-950 dark:via-blue-950 dark:to-indigo-950">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                {t("dashboard.welcome")}, {user?.user_data.email}
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Manage your documents and chat with AI
              </p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="upload" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-0 shadow-lg p-1">
            <TabsTrigger
              value="upload"
              className="flex items-center space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white transition-all duration-300"
            >
              <Upload className="h-4 w-4" />
              <span>{t("dashboard.uploadFiles")}</span>
            </TabsTrigger>

            <TabsTrigger
              onClick={HandelGettingFiles}
              value="files"
              className="flex items-center space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-emerald-600 data-[state=active]:text-white transition-all duration-300"
            >
              <FileText className="h-4 w-4" />
              <span>{t("dashboard.myFiles")}</span>
            </TabsTrigger>

            <TabsTrigger
              value="chat"
              className="flex items-center space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-red-600 data-[state=active]:text-white transition-all duration-300"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{t("dashboard.chat")}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6">
            <div className="p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-lg w-full">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
                {t("dashboard.uploadYourFile")}
              </h2>
              {loadingUpload ? (
    <div className="flex justify-center items-center py-4">
      <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
    </div>
  ) : (
    <input
      type="file"
      onChange={handleUpload}
      className="border rounded-lg px-4 py-2 file:bg-blue-600 file:text-white file:rounded-lg file:px-4 file:py-2 file:cursor-pointer"
    />
  )}
            </div>
          </TabsContent>

          <TabsContent value="files" className="space-y-6">
            <FileList
              files={Commingfiles}
              onFileDeleted={handleFileDeleted}
              onFileSelected={setSelectedFileId}
              showAll={true}
              loading={loadingGettingFile}
            />
          </TabsContent>

          <TabsContent value="chat" className="space-y-6">
            <ChatInterface filecontent={files} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
