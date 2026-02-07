import FileUploadComponent from "./components/file-upload";
import ChatComponent from "./components/chat";

export default function Home() {
  return (
    <div className="h-screen w-screen overflow-hidden">
      <div className="h-full w-full flex">
        {/* Left panel (static) */}
        <div className="w-[30vw] h-full p-4 flex justify-center items-center border-r">
          <FileUploadComponent />
        </div>
        {/* Right panel (only this should scroll internally via ChatComponent) */}
        <div className="w-[70vw] h-full overflow-hidden">
          <ChatComponent />
        </div>
      </div>
    </div>
  );
}
