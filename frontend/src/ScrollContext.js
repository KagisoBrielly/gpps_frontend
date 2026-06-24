import {createContext, useContext} from 'react';
import { useNavigate, useLocation } from 'react-router-dom'


const ScrollContext = createContext()

export function ScrollProvider({ children }) {
  const navigate = useNavigate()
  const location = useLocation()

  const scrollTo = (id) => {
    if(location.pathname==='/'){ 
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
    navigate(`#${id}`, { replace: true });
    }
    else{
      navigate(`/#${id}`);
    }
  }

  return (
    <ScrollContext.Provider value={{ scrollTo }}>
      {children}
    </ScrollContext.Provider>
  )
}

export const useScroll = () => useContext(ScrollContext)