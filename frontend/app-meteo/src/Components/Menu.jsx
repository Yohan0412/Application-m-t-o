import React from "react";
import { slide as Menu } from "react-burger-menu";
import "./Menu.css";

function NavBar() {
  return (
    <div className="NavBar">
      <div className="menuBurger">
        <Menu>
          <a className="menu-item" href="/">
              Home
             </a>
        </Menu>
      </div>
    </div>
  );
}

export default NavBar;