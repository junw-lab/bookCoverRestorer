// the current code is intended to be used with epub 2 in a single chosen case.
// epub 3 support intended later.

const fileInput = document.querySelector("input[type=file]")
const output = document.querySelector("#output")
fileInput.addEventListener("change", async () => {
    const files = fileInput.files

    if (files.length == 0) {
        output.textContent = 'Nothing uploaded yet...'
    } else {
        for (const file of files) {
            const bookDiv = document.createElement('div')
            const paragraph = document.createElement('p')


            const dot = file.name.lastIndexOf(".")
            // Intend to use an API to find the proper title and author
            const extension = file.name.slice(dot + 1)
            if (file.size != 0) {
                const { title, creator, source, identifier, coverImage } = await readFile(file)
                const acceptButton = document.createElement('button')

                acceptButton.textContent = 'Change cover?'
                acceptButton.addEventListener("click", async () => {
                    console.log('button clicked')
                })
                const dot = file.name.lastIndexOf(".")
                paragraph.textContent = (`${title} | ${creator} | ISBN: ${source} | ${file.size} bytes | ${extension}`)
                bookDiv.append(paragraph)
                bookDiv.append(coverImage)
                bookDiv.append(acceptButton)
                output.append(bookDiv)
    
                
            } else {
                paragraph.textContent = `Invalid entry. Possibly corrupted? ${file.size} bytes`
                bookDiv.append(paragraph)
                output.append(bookDiv)
            }

        }


    }
})



async function readFile(file) {
    const zip = new JSZip();
    // access the archive of the epub
    const archive = await zip.loadAsync(file)
    // package.opf stores metadata
    // find the path to package.opf by looking inside container.xml
    const container = archive.file("META-INF/container.xml")
    const containerString = await container.async("string")
    const containerXml = new DOMParser().parseFromString(containerString, "text/xml")
    const rootFile = containerXml.querySelector('rootfile')
    const opfPath = rootFile.getAttribute('full-path')
    const opfFile = archive.file(opfPath)
    const opfString = await opfFile.async("string")
    const opfXml = new DOMParser().parseFromString(opfString, "text/xml")
    const title = opfXml.querySelector('title').textContent
    const creator = opfXml.querySelector('creator').textContent
    // source isbn
    const source = opfXml.querySelector('source').textContent.slice(9)
    // idenfier isbn
    const identifier = opfXml.querySelector('identifier').textContent
    const coverImage = await findCoverPage(archive, opfPath, opfXml, title, creator)
    return { title, creator, source, identifier, coverImage }

}

async function findCoverPage(archive, opfPath, opfXml, trackName, artistName) {
    // the opf guide points to the cover page
    const coverRef = opfXml.querySelector('guide reference[type="cover"]')
    const coverHref = coverRef.getAttribute("href")

    // find and read the cover element
    const opfFolder = opfPath.slice(0, opfPath.lastIndexOf("/") + 1)
    const coverPath = opfFolder + coverHref
    const coverFile = archive.file(coverPath)
    const coverHtml = await coverFile.async("string")
    console.log("coverHTML: ", coverHtml)
    const coverXml = new DOMParser().parseFromString(coverHtml, "text/xml")
    const queryCoverXml = coverXml.querySelector("svg")
    // find the svg cover of the book (what gets displayed on the first page)
    console.log("Cover xml: ", queryCoverXml)
    const coverImage = await retrieveExternalCover(trackName, artistName)
    return coverImage


}

async function retrieveExternalCover(trackName, artistName) {
    const search = encodeURIComponent(`${trackName} ${artistName}`)
    // it must be run from a server. Otherwise cross origin error.
    const response = await fetch(`https://itunes.apple.com/search?term=${search}&entity=ebook&limit=1`)
    const data = await response.json()
    // request 1200x1200 high quality cover
    const coverUrl = data.results[0].artworkUrl100.replace("100x100bb", "1200x1200bb")
    console.log('coverUrl: ', coverUrl)
    const imageResponse = await (await fetch(coverUrl)).blob()
    console.log('imageResponse: ', imageResponse)
    const imageUrl = URL.createObjectURL(imageResponse)
    console.log("imageUrl: ", imageUrl)
    const image = document.createElement('img')
    image.src = imageUrl
    return image
    // Return object
    // {
    //     "resultCount": 1,
    //     "results": {
    //         [
    //             "trackName": trackName,
    //             "artistName": artistName
    //         ]
    //     }
    // }
}
