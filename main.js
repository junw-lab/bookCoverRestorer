// the current code is intended to be used with epub 2 in a single chosen case.
// epub 3 support intended later.

const fileInput = document.querySelector("input[type=file]")
const output = document.querySelector("#output")

fileInput.addEventListener("change", async () => {
    const files = fileInput.files

    if (files.length == 0) {
        output.textContent = 'Nothing uploaded yet...'
    } else {
        const lines = []
        for (const file of files) {
            const dot = file.name.lastIndexOf(".")
            // Intend to use an API to find the proper title and author
            const fileName = file.name.slice(0, dot)
            const extension = file.name.slice(dot + 1)
            if (file.size != 0) {
                console.log("File: ", file)
                const zip = new JSZip();
                // access the archive of the epub
                const archive = await zip.loadAsync(file)
                findCoverPage(archive)                
                const dot = file.name.lastIndexOf(".")
                lines.push(`${fileName} | ${file.size} bytes | ${extension}`)
                
            } else {
                lines.push(`Invalid entry. Possibly corrupted? ${file.size} bytes`)
            }
            
        }
        const numberedLines = lines.map((line, index) => `${index + 1}. ${line}`)
        output.textContent = `Files:\n${numberedLines.join("\n")}`

    }
})

async function findCoverPage(archive){
    // find the path to the opf file by looking inside container.xml
    const container = archive.file("META-INF/container.xml")
    const containerString = await container.async("string")
    const containerXml = new DOMParser().parseFromString(containerString, "text/xml")
    const rootFile = containerXml.querySelector('rootfile')
    const opfPath = rootFile.getAttribute('full-path')
    
    // the opf guide points to the cover page
    const opfFile = archive.file(opfPath)
    const opfString = await opfFile.async("string")
    const opfXml = new DOMParser().parseFromString(opfString, "text/xml")
    const coverRef = opfXml.querySelector('guide reference[type="cover"]')
    const coverHref = coverRef.getAttribute("href")

    // find and read the cover element
    const opfFolder = opfPath.slice(0, opfPath.lastIndexOf("/") + 1 )
    const coverPath = opfFolder + coverHref
    const coverFile = archive.file(coverPath)
    const coverHtml = await coverFile.async("string")
    const coverXml = new DOMParser().parseFromString(coverHtml, "text/xml")
    const queryCoverXml = coverXml.querySelector("svg")
    // find the svg cover of the book (what gets displayed on the first page)
    console.log("Cover xml: ", queryCoverXml)
}