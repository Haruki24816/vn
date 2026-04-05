<script setup>
import { reactive } from "vue"
import { getFiles } from "./getFiles"

const data = reactive({
  sounds: {},
  novel: [],
  select: 0,
  soundPage: 0,
})

async function addSounds(event) {
  const files = await getFiles(event)
  const types = ["audio/mpeg"]
  for (const file of Object.values(files)) {
    if (types.includes(file.type)) {
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () => {
          resolve(reader.result)
        }
        reader.readAsDataURL(file)
      })
      const audio = new Audio(dataUrl)
      data.sounds[file.name] = {
        audio: audio,
        page: data.soundPage,
      }
    }
  }
}

async function playSound(soundName) {
  const audio = data.sounds[soundName].audio
  audio.play()
  await sleep(audio.duration)
  console.log(audio.duration)
}

function setSound(soundName) {
  removeSound(data.select)
  data.novel[data.select] += ";" + soundName
}

async function setNovel(event) {
  const files = await getFiles(event)
  const file = Object.values(files)[0]
  if (file.type != "text/plain") {
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    data.novel = reader.result.split("\n")
  }
  reader.readAsText(file)
}

function removeSound(lineNumber) {
  data.novel[lineNumber] = data.novel[lineNumber].split(";")[0]
}

async function playAll() {
  while (data.select < data.novel.length) {
    if (data.select > 10) {
      const element = document.getElementById(data.select - 10)
      element.scrollIntoView()
    }
    const line = data.novel[data.select]
    if (line.split(";")[1] != undefined) {
      const soundName = line.split(";")[1]
      if (data.sounds[soundName] != undefined) {
        await playSound(soundName)
      }
    }
    await sleep(0.5)
    data.select += 1
  }
  console.log("!")
}

async function sleep(sec) {
  await new Promise((resolve) => {
    setTimeout(() => {
      resolve()
    }, sec * 1000)
  })
}

function stop(audio) {
  audio.pause()
  audio.fastSeek(0)
}

function save() {
  let text = ""
  for (const line of data.novel) {
    text += line + "\n"
  }
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "novel.txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="box">
    <div class="sound" @drop.prevent="addSounds" @dragover.prevent>
      <div class="float">
        <div>
          <button @click="playAll">再生</button>
          <button @click="data.select = data.novel.length">停止</button>
          <button @click="save">保存</button>
          <button @click="data.soundPage = 0">0</button>
          <button @click="data.soundPage = 1">1</button>
          <button @click="data.soundPage = 2">2</button>
          <button @click="data.soundPage = 3">3</button>
        </div>
      </div>
      <template v-for="(soundData, soundName) in data.sounds">
        <div v-if="soundData.page == data.soundPage">
          <button @click="playSound(soundName)">▶</button>
          <button @click="stop(soundData.audio)">■</button>
          <button @click="setSound(soundName)">＋</button>
          {{ soundName }}
        </div>
      </template>
    </div>
    <div class="novel" @drop.prevent="setNovel" @dragover.prevent>
      <div v-for="(line, lineNumber) in data.novel" class="line" :class="{ select: lineNumber == data.select }"
        @click="data.select = lineNumber" :id="lineNumber">
        {{ line.split(";")[0] }}
        <button v-if="line.split(';')[1] != undefined" @click="removeSound(lineNumber)">
          {{ line.split(";")[1] }}
        </button>
      </div>
    </div>
  </div>
</template>

<style>
html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
}

.box {
  display: flex;
  width: 100vw;
  height: 100vh;
}

.sound {
  width: 400px;
  height: 100%;
  background-color: lightgray;
  overflow: auto;
  font-size: 10px;
}

button {
  cursor: pointer;
}

.novel {
  flex-grow: 1;
  height: 100%;
  overflow: auto;
  width: 0;
}

.line {
  padding-bottom: 1em;
}

.float {
  position: relative;
  height: 32px;
}

.float>div {
  position: fixed;
}

.select {
  background-color: lightgrey;
}
</style>
