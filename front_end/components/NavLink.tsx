"use client";
import { navLink } from "@/constant/Constant";
import { useEffect, useState } from "react";
import Link from "next/link";

const NavLink = ({
  pathname,
  toggleMenu,
}: {
  pathname: string;
  toggleMenu: boolean;
}) => {
  const [toggle, setToggle] = useState<string>("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToggle(pathname?.slice(1));
  }, [pathname]);

  return (
    <>
      {navLink.map((arr) => (
        <li
          title={arr.name}
          onClick={() => {
            setToggle(arr.cat);
          }}
          key={arr.name}
          className={`${arr.name === "Chat" ? "max-ssx:hidden" : ""} max-ssx:flex-1 max-ssx:flex max-ssx:justify-center `}
        >
          <Link
            aria-label={arr.cat}
            href={`/${arr.cat}`}
            className={`${
              toggle == arr.cat ? "bg-light-purple" : ""
            } ssx:w-full hover:bg-light-purple flex py-2 px-3 max-ssx:px-1.5 max-ssx:py-1.5 max-ssx:w-full ssx:gap-5 items-center justify-center ssx:justify-start rounded-xl group cursor-pointer max-ssx:flex-col max-ssx:h-fit max-ssx:text-center gap-1 transition-colors`}
          >
            <span
              className={`${
                toggle == arr.cat ? "text-white" : "text-light-purple"
              } group-hover:text-white max-ssx:[&>svg]:w-6 max-ssx:[&>svg]:h-6 ${
                toggleMenu ? "mx-auto" : ""
              }`}
            >
              {arr.icon}
            </span>
            {toggleMenu ? (
              ""
            ) : (
              <span className="font-semibold max-ssx:text-[11px] max-ssx:leading-tight text-base tracking-wider truncate max-ssx:max-w-full">
                {arr.name}
              </span>
            )}
          </Link>
        </li>
      ))}
    </>
  );
};

export default NavLink;
