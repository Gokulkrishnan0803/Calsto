import React, { useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { mount } from "mes/App";


export default function RemoteWrapper() {

  const ref = useRef(null);
  const instance = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();



  useEffect(() => {


    instance.current = mount(ref.current, {

      initialPath: location.pathname,


      onNavigate: ({ pathname }) => {

        if (location.pathname !== pathname) {

          navigate(pathname);

        }

      }

    });


    return () => {

      instance.current?.unmount();

    }


  }, []);



  return <div ref={ref} />;

}