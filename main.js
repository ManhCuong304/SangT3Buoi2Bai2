async function getData() {
    try {
        let res = await fetch('http://localhost:3000/posts');
        let posts = await res.json();
        let body = document.getElementById('table_body');
        body.innerHTML = '';
        for (const post of posts) {
            if (post.isDeleted) {
                body.innerHTML += `<tr class="deleted">
                    <td>${post.id}</td>
                    <td>${post.title}</td>
                    <td>${post.views}</td>
                    <td><button type="button" onclick="Restore(${post.id})">Restore</button></td>
                </tr>`;
            } else {
                body.innerHTML += `<tr>
                    <td>${post.id}</td>
                    <td>${post.title}</td>
                    <td>${post.views}</td>
                    <td>
                      <button type="button" onclick="Edit(${post.id})">Edit</button>
                      <button type="button" onclick="Delete(${post.id})">Delete</button>
                    </td>
                </tr>`;
            }
        }
    } catch (error) {
        console.log(error);
    }
}

async function Save() {
    let id = document.getElementById('txt_id').value.trim();
    let title = document.getElementById('txt_title').value;
    let views = document.getElementById('txt_views').value;

    if (!id) {
        // compute next id from existing posts
        let resAll = await fetch('http://localhost:3000/posts');
        if (!resAll.ok) { console.error('Không thể lấy posts để sinh id'); return; }
        let posts = await resAll.json();
        let maxId = 0;
        for (const p of posts) {
            const n = Number(p.id);
            if (!isNaN(n) && n > maxId) maxId = n;
        }
        id = String(maxId + 1);
    }

    // check if exists
    let getItem = await fetch('http://localhost:3000/posts/' + id);
    if (getItem.ok) {
        // edit (preserve isDeleted flag)
        let existing = await getItem.json();
        let res = await fetch('http://localhost:3000/posts/'+id, {
            method: 'PUT',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: existing.id,
                title: title,
                views: views,
                isDeleted: existing.isDeleted || false
            })
        })
        if (res.ok) {
            console.log("thanh cong");
            getData();
        }
    } else {
        //create
        let res = await fetch('http://localhost:3000/posts', {
            method: 'POST',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: id,
                title: title,
                views: views,
                isDeleted: false
            })
        })
        if (res.ok) {
            console.log("thanh cong");
            getData();
        }
    }
}

async function Delete(id) {
    let res = await fetch('http://localhost:3000/posts/' + id, {
        method: 'PATCH',
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ isDeleted: true })
    })
    if (res.ok) {
        console.log("xoa mem thanh cong");
        getData();
    }
}

async function Restore(id) {
    let res = await fetch('http://localhost:3000/posts/' + id, {
        method: 'PATCH',
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ isDeleted: false })
    })
    if (res.ok) {
        console.log("phuc hoi thanh cong");
        getData();
    }
}

async function Edit(id) {
    let res = await fetch('http://localhost:3000/posts/' + id);
    if (res.ok) {
        let post = await res.json();
        document.getElementById('txt_id').value = post.id;
        document.getElementById('txt_title').value = post.title;
        document.getElementById('txt_views').value = post.views;
    }
}

function New() {
    document.getElementById('txt_id').value = '';
    document.getElementById('txt_title').value = '';
    document.getElementById('txt_views').value = '';
    document.getElementById('txt_id').placeholder = '(auto)';
}

document.addEventListener('DOMContentLoaded', getData);

