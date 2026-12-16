import {createRoot} from "react-dom/client";
import {useRosterSearch} from "../src/hooks/use-url-search";
import {SearchInput} from "../src/components/ui/search-input";

function List() {
  const {search,setSearch,currentPage,itemsPerPage,updateUrlParams}=useRosterSearch();
  return <>
    <SearchInput value={search} onChange={setSearch} delay={30} />
    <output>{search} · {currentPage} · {itemsPerPage}</output>
    <button onClick={()=>updateUrlParams(2, itemsPerPage)}>Next</button>
    <a href="/details">Details</a>
  </>;
}
createRoot(document.getElementById("root")!).render(<List/>);
