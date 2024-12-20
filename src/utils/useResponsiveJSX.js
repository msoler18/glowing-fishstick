import { useEffect, useState } from 'react';

const useResponsiveJSX = (breakpoints) => {
  const [index, setIndex ] = useState(0);

  useEffect(() => {
    const updateIndex = () => {
      const width = window.innerWidth;
      const newIndex = breakpoints.findIndex((bp) => width <= bp);
      setIndex(newIndex == -1 ? breakpoints.length : newIndex);
    };

    updateIndex();

  }, [breakpoints]);

  return index;

}

export default useResponsiveJSX;