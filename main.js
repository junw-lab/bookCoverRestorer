const fileInput = document.querySelector("input[type=file]")
const output = document.querySelector("#output")

fileInput.addEventListener("change", async () => {
    files = fileInput.files
    if (files.length == 0) {
        output.textContent = 'Nothing uploaded yet...'
    } else {
        const names = []
        for (const file of files){
            names.push(file.name)
        }
        output.textContent = `Files:\n${names.join("\n")}`
        
    }
})