const START = 11001
const END = 12000
const TIMEOUT_MS = 5000
const CONCURRENCY = 10

function formatCode(n) {
    return String(n).padStart(4, '0')
}

async function fetchOne(code) {
    const url = `https://${code}.cq707.com/`
    try {
        const response = await fetch(url, {
            signal: AbortSignal.timeout(TIMEOUT_MS),
            redirect: 'follow',
        })
        const text = await response.text()
        if (text.trim()) {
            console.log(`抓取成功 ${url}`)
            return url
        }
        console.log(`抓取失败 ${url} 无数据`)
        return ''
    }
    catch (error) {
        const reason = error.name === 'TimeoutError' || error.name === 'AbortError' ? '超时' : '无数据'
        console.log(`抓取失败 ${url} ${reason}`)
        return ''
    }
}

async function main() {
    const codes = []
    for (let i = START; i <= END; i++) {
        codes.push(formatCode(i))
    }

    let index = 0
    let failed = 0
    const successUrls = []

    async function worker() {
        while (index < codes.length) {
            const current = index
            index += 1
            const url = await fetchOne(codes[current])
            if (url) {
                successUrls.push(url)
            }
            else {
                failed += 1
            }
        }
    }

    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()))
    successUrls.sort()
    console.log(`完成: 成功 ${successUrls.length}, 失败 ${failed}, 共 ${codes.length}`)
    console.log('抓取成功:')
    for (const url of successUrls) {
        console.log(url)
    }
}

main()
