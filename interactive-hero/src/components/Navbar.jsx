import { ShoppingBag, Menu } from "lucide-react";

export default function Navbar() {
  return (
    <header className="navbar">
      <a className="wordmark" href="#" aria-label="Home">YOUR<br /><strong>NAME</strong></a>
      <div className="nav-mark" aria-hidden="true">✳</div>
      <div className="nav-actions">
        <a className="store-link" href="#discover"><ShoppingBag size={16} strokeWidth={2.4}/> STORE</a>
        <button className="menu-button" aria-label="Open menu"><Menu size={25}/></button>
      </div>
    </header>
  );
}