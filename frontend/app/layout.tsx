import { type Metadata } from "next";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import './globals.css'
import { Toaster } from "@/components/ui/toast";
import NavBar from "@/components/nav";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata:Metadata = {
  title: "Blog website",
  description: "They are going"
}

const RootLayout = ({children}: LayoutProps<"/">) =>{
  return(
    <html className={cn("font-sans", geist.variable)}>
      <body className="max-w-375 w-full mx-auto">
        <NavBar />
       <main> {children}</main>
        <Toaster />
      </body>
    </html>
  )
}

export default RootLayout