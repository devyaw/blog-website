"use client"
import { Button } from "./ui/button"


const NavBar = () => {
    return(
        <section className="sticky h-18 flex justify-between items-center w-full  navigation  px-15 z-50 border-4 ">
            <p>Blogs</p>
            <nav>
                <ul className="flex gap-6">
                    <li>Home</li>
                    <li>Blogs</li>
                    <li>About</li>
                </ul>
            </nav>
            <div className="btns flex gap-2">
                <Button variant="outline" className="px-7 py-5 cursor-pointer text-[0.8rem] tracking-wider">Login</Button>
                <Button   className="px-7 py-5 cursor-pointer text-[0.8rem] tracking-wider">SignUp</Button>
            </div>
        </section>
    )
}


export default NavBar