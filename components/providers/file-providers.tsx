"use client";

import { da } from "date-fns/locale";
import type React from "react";
import { createContext, useContext, useState, useEffect } from "react";

export interface CommingFileType {
  id: number;
  filename: string;
  filepath: string;
  user_id: number;
  content: string;
}

interface FileContextType {
  test: string;
  Commingfiles: CommingFileType[];
  changeTest: (arg: string) => void;
  gettingFiles: (access_token: string) => Promise<boolean>;
  uploadFile: (file: File, access_token: string) => Promise<boolean>;
  deleteFile: (id: number, access_token: string) => Promise<boolean>;
  readFile: (id: number, access_token: string) => Promise<CommingFileType>;
  chatwithfile: (
    id: number,
    access_token: string,
    message: string
  ) => Promise<CommingFileType>;
}

const FileContext = createContext<FileContextType | undefined>(undefined);

export function FileProvider({ children }: { children: React.ReactNode }) {
  const [test, setTest] = useState<string>("cc");
  const [Commingfiles, setCommingFiles] = useState<CommingFileType[]>([]);

  const changeTest = (arg: string) => {
    setTest(arg);
  };

  const chatwithfile = async (
    id: number,
    access_token: string,
    message: string
  ) => {
    try {
      const response = await fetch("/api/files/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, access_token, message }),
      });

      const data = await response.json();

      if (response.ok) {
        return data;
      } else {
        console.error("Read failed:", data.error);
        return null;
      }
    } catch (error) {
      console.error("Read error:", error);
      return null;
    }
  };

  const gettingFiles = async (access_token: string) => {
    try {
      const response = await fetch("/api/files", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ access_token }),
      });

      if (response.ok) {
        const file_names = await response.json();

        setCommingFiles(file_names.files);
        return true;
      } else {
        console.log("error");
        return false;
      }
    } catch (error) {
      console.log("error");
      return false;
    }
  };

  const uploadFile = async (file: File, access_token: string) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("access_token", access_token);

      const response = await fetch("/api/files/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        console.log("Upload success");
        return true;
      } else {
        console.log("Upload failed");
        return false;
      }
    } catch (error) {
      console.error("Upload error:", error);
      return false;
    }
  };

  const deleteFile = async (id: number, access_token: string) => {
    try {
      const response = await fetch("/api/files/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, access_token }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log("File deleted:");
        return true;
      } else {
        console.error("Delete failed:", data.error);
        return false;
      }
    } catch (error) {
      console.error("Delete error:", error);
      return false;
    }
  };

  const readFile = async (id: number, access_token: string) => {
    try {
      const response = await fetch("/api/files/read", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, access_token }),
      });

      const data = await response.json();

      if (response.ok) {
        return data.file; // returns { file_id, filename, filepath, content }
      } else {
        console.error("Read failed:", data.error);
        return null;
      }
    } catch (error) {
      console.error("Read error:", error);
      return null;
    }
  };

  return (
    <FileContext.Provider
      value={{
        test,
        changeTest,
        gettingFiles,
        Commingfiles,
        uploadFile,
        deleteFile,
        readFile,
        chatwithfile,
      }}
    >
      {children}
    </FileContext.Provider>
  );
}

export function useFile() {
  const context = useContext(FileContext);
  if (context === undefined) {
    throw new Error("useFile must be used within an FileProvider");
  }
  return context;
}
