"use client"


const HomeLayout = () => {
  const changeTheme = () => {
  document.documentElement.classList.toggle("dark")
   }
  return(
    <section className="w-full h-screen ">
    <div className="flex justify-between w-full">
      <h2>This is my Home</h2>
      <button onClick={changeTheme}>Change</button>
    </div>
  </section>
  )
}

export default HomeLayout