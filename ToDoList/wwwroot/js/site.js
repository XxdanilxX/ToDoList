function toggleSidebar() {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.querySelector(".overlay");

    sidebar.classList.toggle("open");
    overlay.classList.toggle("active");
} 