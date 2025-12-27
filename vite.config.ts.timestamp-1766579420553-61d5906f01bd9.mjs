// vite.config.ts
import { defineConfig } from "file:///C:/Users/ANKIT%20MOHAPATRA/orchids-projects/anistream-v1/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/ANKIT%20MOHAPATRA/orchids-projects/anistream-v1/node_modules/@vitejs/plugin-react-swc/index.js";
import path2 from "path";
import { VitePWA } from "file:///C:/Users/ANKIT%20MOHAPATRA/orchids-projects/anistream-v1/node_modules/vite-plugin-pwa/dist/index.js";

// src/visual-edits/component-tagger-plugin.js
import { parse } from "file:///C:/Users/ANKIT%20MOHAPATRA/orchids-projects/anistream-v1/node_modules/@babel/parser/lib/index.js";
import MagicString from "file:///C:/Users/ANKIT%20MOHAPATRA/orchids-projects/anistream-v1/node_modules/magic-string/dist/magic-string.es.mjs";
import { walk } from "file:///C:/Users/ANKIT%20MOHAPATRA/orchids-projects/anistream-v1/node_modules/estree-walker/dist/esm/estree-walker.js";
import path from "path";
var threeFiberElems = [
  "object3D",
  "audioListener",
  "positionalAudio",
  "mesh",
  "batchedMesh",
  "instancedMesh",
  "scene",
  "sprite",
  "lOD",
  "skinnedMesh",
  "skeleton",
  "bone",
  "lineSegments",
  "lineLoop",
  "points",
  "group",
  "camera",
  "perspectiveCamera",
  "orthographicCamera",
  "cubeCamera",
  "arrayCamera",
  "instancedBufferGeometry",
  "bufferGeometry",
  "boxBufferGeometry",
  "circleBufferGeometry",
  "coneBufferGeometry",
  "cylinderBufferGeometry",
  "dodecahedronBufferGeometry",
  "extrudeBufferGeometry",
  "icosahedronBufferGeometry",
  "latheBufferGeometry",
  "octahedronBufferGeometry",
  "planeBufferGeometry",
  "polyhedronBufferGeometry",
  "ringBufferGeometry",
  "shapeBufferGeometry",
  "sphereBufferGeometry",
  "tetrahedronBufferGeometry",
  "torusBufferGeometry",
  "torusKnotBufferGeometry",
  "tubeBufferGeometry",
  "wireframeGeometry",
  "tetrahedronGeometry",
  "octahedronGeometry",
  "icosahedronGeometry",
  "dodecahedronGeometry",
  "polyhedronGeometry",
  "tubeGeometry",
  "torusKnotGeometry",
  "torusGeometry",
  "sphereGeometry",
  "ringGeometry",
  "planeGeometry",
  "latheGeometry",
  "shapeGeometry",
  "extrudeGeometry",
  "edgesGeometry",
  "coneGeometry",
  "cylinderGeometry",
  "circleGeometry",
  "boxGeometry",
  "capsuleGeometry",
  "material",
  "shadowMaterial",
  "spriteMaterial",
  "rawShaderMaterial",
  "shaderMaterial",
  "pointsMaterial",
  "meshPhysicalMaterial",
  "meshStandardMaterial",
  "meshPhongMaterial",
  "meshToonMaterial",
  "meshNormalMaterial",
  "meshLambertMaterial",
  "meshDepthMaterial",
  "meshDistanceMaterial",
  "meshBasicMaterial",
  "meshMatcapMaterial",
  "lineDashedMaterial",
  "lineBasicMaterial",
  "primitive",
  "light",
  "spotLightShadow",
  "spotLight",
  "pointLight",
  "rectAreaLight",
  "hemisphereLight",
  "directionalLightShadow",
  "directionalLight",
  "ambientLight",
  "lightShadow",
  "ambientLightProbe",
  "hemisphereLightProbe",
  "lightProbe",
  "spotLightHelper",
  "skeletonHelper",
  "pointLightHelper",
  "hemisphereLightHelper",
  "gridHelper",
  "polarGridHelper",
  "directionalLightHelper",
  "cameraHelper",
  "boxHelper",
  "box3Helper",
  "planeHelper",
  "arrowHelper",
  "axesHelper",
  "texture",
  "videoTexture",
  "dataTexture",
  "dataTexture3D",
  "compressedTexture",
  "cubeTexture",
  "canvasTexture",
  "depthTexture",
  "raycaster",
  "vector2",
  "vector3",
  "vector4",
  "euler",
  "matrix3",
  "matrix4",
  "quaternion",
  "bufferAttribute",
  "float16BufferAttribute",
  "float32BufferAttribute",
  "float64BufferAttribute",
  "int8BufferAttribute",
  "int16BufferAttribute",
  "int32BufferAttribute",
  "uint8BufferAttribute",
  "uint16BufferAttribute",
  "uint32BufferAttribute",
  "instancedBufferAttribute",
  "color",
  "fog",
  "fogExp2",
  "shape",
  "colorShiftMaterial"
];
var dreiElems = [
  "AsciiRenderer",
  "Billboard",
  "Clone",
  "ComputedAttribute",
  "Decal",
  "Edges",
  "Effects",
  "GradientTexture",
  "MarchingCubes",
  "Outlines",
  "PositionalAudio",
  "Sampler",
  "ScreenSizer",
  "ScreenSpace",
  "Splat",
  "Svg",
  "Text",
  "Text3D",
  "Trail",
  "CubeCamera",
  "OrthographicCamera",
  "PerspectiveCamera",
  "CameraControls",
  "FaceControls",
  "KeyboardControls",
  "MotionPathControls",
  "PresentationControls",
  "ScrollControls",
  "DragControls",
  "GizmoHelper",
  "Grid",
  "Helper",
  "PivotControls",
  "TransformControls",
  "CubeTexture",
  "Fbx",
  "Gltf",
  "Ktx2",
  "Loader",
  "Progress",
  "ScreenVideoTexture",
  "Texture",
  "TrailTexture",
  "VideoTexture",
  "WebcamVideoTexture",
  "CycleRaycast",
  "DetectGPU",
  "Example",
  "FaceLandmarker",
  "Fbo",
  "Html",
  "Select",
  "SpriteAnimator",
  "StatsGl",
  "Stats",
  "Trail",
  "Wireframe",
  "CurveModifier",
  "AdaptiveDpr",
  "AdaptiveEvents",
  "BakeShadows",
  "Bvh",
  "Detailed",
  "Instances",
  "Merged",
  "meshBounds",
  "PerformanceMonitor",
  "Points",
  "Preload",
  "Segments",
  "Fisheye",
  "Hud",
  "Mask",
  "MeshPortalMaterial",
  "RenderCubeTexture",
  "RenderTexture",
  "View",
  "MeshDiscardMaterial",
  "MeshDistortMaterial",
  "MeshReflectorMaterial",
  "MeshRefractionMaterial",
  "MeshTransmissionMaterial",
  "MeshWobbleMaterial",
  "PointMaterial",
  "shaderMaterial",
  "SoftShadows",
  "CatmullRomLine",
  "CubicBezierLine",
  "Facemesh",
  "Line",
  "Mesh",
  "QuadraticBezierLine",
  "RoundedBox",
  "ScreenQuad",
  "AccumulativeShadows",
  "Backdrop",
  "BBAnchor",
  "Bounds",
  "CameraShake",
  "Caustics",
  "Center",
  "Cloud",
  "ContactShadows",
  "Environment",
  "Float",
  "Lightformer",
  "MatcapTexture",
  "NormalTexture",
  "RandomizedLight",
  "Resize",
  "ShadowAlpha",
  "Shadow",
  "Sky",
  "Sparkles",
  "SpotLightShadow",
  "SpotLight",
  "Stage",
  "Stars",
  "OrbitControls"
];
var shouldTag = (name) => !threeFiberElems.includes(name) && !dreiElems.includes(name);
var isNextImageAlias = (aliases, name) => aliases.has(name);
var extractLiteralValue = (node) => {
  if (!node) return void 0;
  switch (node.type) {
    case "StringLiteral":
      return node.value;
    case "NumericLiteral":
      return node.value;
    case "BooleanLiteral":
      return node.value;
    case "ObjectExpression":
      const obj = {};
      for (const prop of node.properties) {
        if (prop.type === "ObjectProperty" && !prop.computed) {
          const key = prop.key.type === "Identifier" ? prop.key.name : prop.key.value;
          obj[key] = extractLiteralValue(prop.value);
        }
      }
      return obj;
    case "ArrayExpression":
      return node.elements.map((el) => extractLiteralValue(el));
    default:
      return void 0;
  }
};
var findVariableDeclarations = (ast) => {
  const variables = /* @__PURE__ */ new Map();
  walk(ast, {
    enter(node) {
      if (node.type === "VariableDeclaration") {
        for (const declarator of node.declarations) {
          if (declarator.id.type === "Identifier" && declarator.init) {
            const varName = declarator.id.name;
            const value = extractLiteralValue(declarator.init);
            variables.set(varName, {
              name: varName,
              type: Array.isArray(value) ? "array" : typeof value === "object" ? "object" : "primitive",
              value,
              arrayItems: Array.isArray(value) ? value : void 0,
              loc: declarator.loc?.start
            });
          }
        }
      }
    }
  });
  return variables;
};
var findMapContext = (node, variables) => {
  let current = node;
  let depth = 0;
  const maxDepth = 10;
  while (current && depth < maxDepth) {
    if (current.type === "CallExpression" && current.callee?.type === "MemberExpression" && current.callee?.property?.name === "map") {
      const arrayName = current.callee.object?.name;
      const mapCallback = current.arguments?.[0];
      if (arrayName && mapCallback?.type === "ArrowFunctionExpression") {
        const itemParam = mapCallback.params?.[0];
        const indexParam = mapCallback.params?.[1];
        if (itemParam?.type === "Identifier") {
          const varInfo = variables.get(arrayName);
          return {
            arrayName,
            itemVarName: itemParam.name,
            arrayItems: varInfo?.arrayItems,
            arrayLoc: varInfo?.loc,
            indexVarName: indexParam?.type === "Identifier" ? indexParam.name : void 0
          };
        }
      }
    }
    current = current.parent;
    depth++;
  }
  return null;
};
var getSemanticName = (node, mapContext, imageAliases) => {
  const getName = () => {
    if (node.name.type === "JSXIdentifier") return node.name.name;
    if (node.name.type === "JSXMemberExpression")
      return `${node.name.object.name}.${node.name.property.name}`;
    return null;
  };
  const tagName = getName();
  if (!tagName) return null;
  if (isNextImageAlias(imageAliases, tagName)) {
    return "img";
  }
  return tagName;
};
function transformSource(src, filename) {
  if (/node_modules/.test(filename)) {
    return { code: src };
  }
  try {
    const ast = parse(src, {
      sourceType: "module",
      plugins: ["jsx", "typescript"]
    });
    const ms = new MagicString(src);
    const rel = path.relative(process.cwd(), filename);
    let mutated = false;
    walk(ast, {
      enter(node, parent) {
        if (parent && !Object.prototype.hasOwnProperty.call(node, "parent")) {
          Object.defineProperty(node, "parent", { value: parent, enumerable: false });
        }
      }
    });
    const variables = findVariableDeclarations(ast);
    const imageAliases = /* @__PURE__ */ new Set();
    walk(ast, {
      enter(node) {
        if (node.type === "ImportDeclaration" && node.source.value === "next/image") {
          for (const spec of node.specifiers) {
            imageAliases.add(spec.local.name);
          }
        }
      }
    });
    walk(ast, {
      enter(node) {
        if (node.type !== "JSXOpeningElement") return;
        const mapContext = findMapContext(node, variables);
        const semanticName = getSemanticName(node, mapContext, imageAliases);
        if (!semanticName || ["Fragment", "React.Fragment"].includes(semanticName) || !isNextImageAlias(imageAliases, semanticName.split("-")[0]) && !shouldTag(semanticName)) return;
        const { line, column } = node.loc.start;
        let orchidsId = `${rel}:${line}:${column}`;
        if (mapContext) {
          orchidsId += `@${mapContext.arrayName}`;
        }
        node.attributes?.forEach((attr) => {
          if (attr.type === "JSXAttribute" && attr.value?.type === "JSXExpressionContainer" && attr.value.expression?.type === "Identifier") {
            const refName = attr.value.expression.name;
            const varInfo = variables.get(refName);
            if (varInfo) {
              orchidsId += `@${refName}`;
            }
          }
        });
        if (mapContext?.indexVarName) {
          ms.appendLeft(node.name.end, ` data-map-index={${mapContext.indexVarName}}`);
        }
        ms.appendLeft(node.name.end, ` data-orchids-id="${orchidsId}" data-orchids-name="${semanticName}"`);
        mutated = true;
      }
    });
    if (mutated) {
      return {
        code: ms.toString(),
        map: ms.generateMap({ hires: true })
      };
    }
    return { code: src };
  } catch (err) {
    console.error("[componentTagger] Parse error:", err);
    return { code: src };
  }
}
function componentTaggerPlugin() {
  return {
    name: "component-tagger",
    enforce: "pre",
    transform(src, id) {
      if (id.endsWith(".jsx") || id.endsWith(".tsx")) {
        return transformSource(src, id);
      }
    }
  };
}

// vite.config.ts
var __vite_injected_original_dirname = "C:\\Users\\ANKIT MOHAPATRA\\orchids-projects\\anistream-v1";
var logErrorsPlugin = () => ({
  name: "log-errors-plugin",
  // Inject a small client-side script that mirrors Vite overlay errors to console
  transformIndexHtml() {
    return {
      tags: [
        {
          tag: "script",
          injectTo: "head",
          children: `(() => {
            try {
              const logOverlay = () => {
                const el = document.querySelector('vite-error-overlay');
                if (!el) return;
                const root = (el.shadowRoot || el);
                let text = '';
                try { text = root.textContent || ''; } catch (_) {}
                if (text && text.trim()) {
                  const msg = text.trim();
                  // Use console.error to surface clearly in DevTools
                  console.error('[Vite Overlay]', msg);
                  // Also mirror to parent iframe with structured payload
                  try {
                    if (window.parent && window.parent !== window) {
                      window.parent.postMessage({
                        type: 'ERROR_CAPTURED',
                        error: {
                          message: msg,
                          stack: undefined,
                          filename: undefined,
                          lineno: undefined,
                          colno: undefined,
                          source: 'vite.overlay',
                        },
                        timestamp: Date.now(),
                      }, '*');
                    }
                  } catch (_) {}
                }
              };

              const obs = new MutationObserver(() => logOverlay());
              obs.observe(document.documentElement, { childList: true, subtree: true });

              window.addEventListener('DOMContentLoaded', logOverlay);
              // Attempt immediately as overlay may already exist
              logOverlay();
            } catch (e) {
              console.warn('[Vite Overlay logger failed]', e);
            }
          })();`
        }
      ]
    };
  }
});
var vite_config_default = defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 3e3
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      devOptions: {
        enabled: true
      },
      includeAssets: ["favicon.ico", "apple-touch-icon.png", "pwa-192x192.png", "pwa-512x512.png", "tv-landscape.svg"]
    }),
    logErrorsPlugin(),
    mode === "development" && componentTaggerPlugin()
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path2.resolve(__vite_injected_original_dirname, "./src")
    }
  }
}));
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAic3JjL3Zpc3VhbC1lZGl0cy9jb21wb25lbnQtdGFnZ2VyLXBsdWdpbi5qcyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXEFOS0lUIE1PSEFQQVRSQVxcXFxvcmNoaWRzLXByb2plY3RzXFxcXGFuaXN0cmVhbS12MVwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcQU5LSVQgTU9IQVBBVFJBXFxcXG9yY2hpZHMtcHJvamVjdHNcXFxcYW5pc3RyZWFtLXYxXFxcXHZpdGUuY29uZmlnLnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9Vc2Vycy9BTktJVCUyME1PSEFQQVRSQS9vcmNoaWRzLXByb2plY3RzL2FuaXN0cmVhbS12MS92aXRlLmNvbmZpZy50c1wiO2ltcG9ydCB7IGRlZmluZUNvbmZpZyB9IGZyb20gXCJ2aXRlXCI7XHJcbmltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3Qtc3djXCI7XHJcbmltcG9ydCBwYXRoIGZyb20gXCJwYXRoXCI7XHJcbmltcG9ydCB7IGNvbXBvbmVudFRhZ2dlciB9IGZyb20gXCJsb3ZhYmxlLXRhZ2dlclwiO1xyXG5pbXBvcnQgeyBWaXRlUFdBIH0gZnJvbSBcInZpdGUtcGx1Z2luLXB3YVwiO1xyXG5pbXBvcnQgeyBjb21wb25lbnRUYWdnZXJQbHVnaW4gfSBmcm9tIFwiLi9zcmMvdmlzdWFsLWVkaXRzL2NvbXBvbmVudC10YWdnZXItcGx1Z2luLmpzXCI7XHJcblxyXG4vLyBNaW5pbWFsIHBsdWdpbiB0byBsb2cgYnVpbGQtdGltZSBhbmQgZGV2LXRpbWUgZXJyb3JzIHRvIGNvbnNvbGVcclxuY29uc3QgbG9nRXJyb3JzUGx1Z2luID0gKCkgPT4gKHtcclxuICBuYW1lOiBcImxvZy1lcnJvcnMtcGx1Z2luXCIsXHJcbiAgLy8gSW5qZWN0IGEgc21hbGwgY2xpZW50LXNpZGUgc2NyaXB0IHRoYXQgbWlycm9ycyBWaXRlIG92ZXJsYXkgZXJyb3JzIHRvIGNvbnNvbGVcclxuICB0cmFuc2Zvcm1JbmRleEh0bWwoKSB7XHJcbiAgICByZXR1cm4ge1xyXG4gICAgICB0YWdzOiBbXHJcbiAgICAgICAge1xyXG4gICAgICAgICAgdGFnOiBcInNjcmlwdFwiLFxyXG4gICAgICAgICAgaW5qZWN0VG86IFwiaGVhZFwiLFxyXG4gICAgICAgICAgY2hpbGRyZW46IGAoKCkgPT4ge1xyXG4gICAgICAgICAgICB0cnkge1xyXG4gICAgICAgICAgICAgIGNvbnN0IGxvZ092ZXJsYXkgPSAoKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBlbCA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoJ3ZpdGUtZXJyb3Itb3ZlcmxheScpO1xyXG4gICAgICAgICAgICAgICAgaWYgKCFlbCkgcmV0dXJuO1xyXG4gICAgICAgICAgICAgICAgY29uc3Qgcm9vdCA9IChlbC5zaGFkb3dSb290IHx8IGVsKTtcclxuICAgICAgICAgICAgICAgIGxldCB0ZXh0ID0gJyc7XHJcbiAgICAgICAgICAgICAgICB0cnkgeyB0ZXh0ID0gcm9vdC50ZXh0Q29udGVudCB8fCAnJzsgfSBjYXRjaCAoXykge31cclxuICAgICAgICAgICAgICAgIGlmICh0ZXh0ICYmIHRleHQudHJpbSgpKSB7XHJcbiAgICAgICAgICAgICAgICAgIGNvbnN0IG1zZyA9IHRleHQudHJpbSgpO1xyXG4gICAgICAgICAgICAgICAgICAvLyBVc2UgY29uc29sZS5lcnJvciB0byBzdXJmYWNlIGNsZWFybHkgaW4gRGV2VG9vbHNcclxuICAgICAgICAgICAgICAgICAgY29uc29sZS5lcnJvcignW1ZpdGUgT3ZlcmxheV0nLCBtc2cpO1xyXG4gICAgICAgICAgICAgICAgICAvLyBBbHNvIG1pcnJvciB0byBwYXJlbnQgaWZyYW1lIHdpdGggc3RydWN0dXJlZCBwYXlsb2FkXHJcbiAgICAgICAgICAgICAgICAgIHRyeSB7XHJcbiAgICAgICAgICAgICAgICAgICAgaWYgKHdpbmRvdy5wYXJlbnQgJiYgd2luZG93LnBhcmVudCAhPT0gd2luZG93KSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICB3aW5kb3cucGFyZW50LnBvc3RNZXNzYWdlKHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgdHlwZTogJ0VSUk9SX0NBUFRVUkVEJyxcclxuICAgICAgICAgICAgICAgICAgICAgICAgZXJyb3I6IHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICBtZXNzYWdlOiBtc2csXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgc3RhY2s6IHVuZGVmaW5lZCxcclxuICAgICAgICAgICAgICAgICAgICAgICAgICBmaWxlbmFtZTogdW5kZWZpbmVkLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGxpbmVubzogdW5kZWZpbmVkLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGNvbG5vOiB1bmRlZmluZWQsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgc291cmNlOiAndml0ZS5vdmVybGF5JyxcclxuICAgICAgICAgICAgICAgICAgICAgICAgfSxcclxuICAgICAgICAgICAgICAgICAgICAgICAgdGltZXN0YW1wOiBEYXRlLm5vdygpLFxyXG4gICAgICAgICAgICAgICAgICAgICAgfSwgJyonKTtcclxuICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICAgIH0gY2F0Y2ggKF8pIHt9XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgfTtcclxuXHJcbiAgICAgICAgICAgICAgY29uc3Qgb2JzID0gbmV3IE11dGF0aW9uT2JzZXJ2ZXIoKCkgPT4gbG9nT3ZlcmxheSgpKTtcclxuICAgICAgICAgICAgICBvYnMub2JzZXJ2ZShkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQsIHsgY2hpbGRMaXN0OiB0cnVlLCBzdWJ0cmVlOiB0cnVlIH0pO1xyXG5cclxuICAgICAgICAgICAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsIGxvZ092ZXJsYXkpO1xyXG4gICAgICAgICAgICAgIC8vIEF0dGVtcHQgaW1tZWRpYXRlbHkgYXMgb3ZlcmxheSBtYXkgYWxyZWFkeSBleGlzdFxyXG4gICAgICAgICAgICAgIGxvZ092ZXJsYXkoKTtcclxuICAgICAgICAgICAgfSBjYXRjaCAoZSkge1xyXG4gICAgICAgICAgICAgIGNvbnNvbGUud2FybignW1ZpdGUgT3ZlcmxheSBsb2dnZXIgZmFpbGVkXScsIGUpO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICB9KSgpO2BcclxuICAgICAgICB9XHJcbiAgICAgIF1cclxuICAgIH07XHJcbiAgfSxcclxufSk7XHJcblxyXG4vLyBodHRwczovL3ZpdGVqcy5kZXYvY29uZmlnL1xyXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoKHsgbW9kZSB9KSA9PiAoe1xyXG4gIHNlcnZlcjoge1xyXG4gICAgaG9zdDogXCI6OlwiLFxyXG4gICAgcG9ydDogMzAwMCxcclxuICB9LFxyXG4gICAgcGx1Z2luczogW1xyXG4gICAgICByZWFjdCgpLFxyXG4gICAgICAgIFZpdGVQV0Eoe1xyXG4gICAgICAgICAgcmVnaXN0ZXJUeXBlOiAnYXV0b1VwZGF0ZScsXHJcbiAgICAgICAgICBkZXZPcHRpb25zOiB7XHJcbiAgICAgICAgICAgIGVuYWJsZWQ6IHRydWVcclxuICAgICAgICAgIH0sXHJcbiAgICAgICAgICBpbmNsdWRlQXNzZXRzOiBbJ2Zhdmljb24uaWNvJywgJ2FwcGxlLXRvdWNoLWljb24ucG5nJywgJ3B3YS0xOTJ4MTkyLnBuZycsICdwd2EtNTEyeDUxMi5wbmcnLCAndHYtbGFuZHNjYXBlLnN2ZyddLFxyXG4gICAgICAgIH0pLFxyXG4gICAgICBsb2dFcnJvcnNQbHVnaW4oKSxcclxuICAgICAgbW9kZSA9PT0gJ2RldmVsb3BtZW50JyAmJiBjb21wb25lbnRUYWdnZXJQbHVnaW4oKSxcclxuICAgIF0uZmlsdGVyKEJvb2xlYW4pLFxyXG4gIHJlc29sdmU6IHtcclxuICAgIGFsaWFzOiB7XHJcbiAgICAgIFwiQFwiOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCBcIi4vc3JjXCIpLFxyXG4gICAgfSxcclxuICB9LFxyXG59KSk7IiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxBTktJVCBNT0hBUEFUUkFcXFxcb3JjaGlkcy1wcm9qZWN0c1xcXFxhbmlzdHJlYW0tdjFcXFxcc3JjXFxcXHZpc3VhbC1lZGl0c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcQU5LSVQgTU9IQVBBVFJBXFxcXG9yY2hpZHMtcHJvamVjdHNcXFxcYW5pc3RyZWFtLXYxXFxcXHNyY1xcXFx2aXN1YWwtZWRpdHNcXFxcY29tcG9uZW50LXRhZ2dlci1wbHVnaW4uanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1VzZXJzL0FOS0lUJTIwTU9IQVBBVFJBL29yY2hpZHMtcHJvamVjdHMvYW5pc3RyZWFtLXYxL3NyYy92aXN1YWwtZWRpdHMvY29tcG9uZW50LXRhZ2dlci1wbHVnaW4uanNcIjtpbXBvcnQgeyBwYXJzZSB9IGZyb20gJ0BiYWJlbC9wYXJzZXInO1xyXG5pbXBvcnQgTWFnaWNTdHJpbmcgZnJvbSAnbWFnaWMtc3RyaW5nJztcclxuaW1wb3J0IHsgd2FsayB9IGZyb20gJ2VzdHJlZS13YWxrZXInO1xyXG5pbXBvcnQgcGF0aCBmcm9tICdwYXRoJztcclxuXHJcbi8qIFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMCBCbGFja2xpc3RzICovXHJcbmNvbnN0IHRocmVlRmliZXJFbGVtcyA9IFtcclxuICAgIFwib2JqZWN0M0RcIixcclxuICAgIFwiYXVkaW9MaXN0ZW5lclwiLFxyXG4gICAgXCJwb3NpdGlvbmFsQXVkaW9cIixcclxuICAgIFwibWVzaFwiLFxyXG4gICAgXCJiYXRjaGVkTWVzaFwiLFxyXG4gICAgXCJpbnN0YW5jZWRNZXNoXCIsXHJcbiAgICBcInNjZW5lXCIsXHJcbiAgICBcInNwcml0ZVwiLFxyXG4gICAgXCJsT0RcIixcclxuICAgIFwic2tpbm5lZE1lc2hcIixcclxuICAgIFwic2tlbGV0b25cIixcclxuICAgIFwiYm9uZVwiLFxyXG4gICAgXCJsaW5lU2VnbWVudHNcIixcclxuICAgIFwibGluZUxvb3BcIixcclxuICAgIFwicG9pbnRzXCIsXHJcbiAgICBcImdyb3VwXCIsXHJcbiAgICBcImNhbWVyYVwiLFxyXG4gICAgXCJwZXJzcGVjdGl2ZUNhbWVyYVwiLFxyXG4gICAgXCJvcnRob2dyYXBoaWNDYW1lcmFcIixcclxuICAgIFwiY3ViZUNhbWVyYVwiLFxyXG4gICAgXCJhcnJheUNhbWVyYVwiLFxyXG4gICAgXCJpbnN0YW5jZWRCdWZmZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJidWZmZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJib3hCdWZmZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJjaXJjbGVCdWZmZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJjb25lQnVmZmVyR2VvbWV0cnlcIixcclxuICAgIFwiY3lsaW5kZXJCdWZmZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJkb2RlY2FoZWRyb25CdWZmZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJleHRydWRlQnVmZmVyR2VvbWV0cnlcIixcclxuICAgIFwiaWNvc2FoZWRyb25CdWZmZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJsYXRoZUJ1ZmZlckdlb21ldHJ5XCIsXHJcbiAgICBcIm9jdGFoZWRyb25CdWZmZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJwbGFuZUJ1ZmZlckdlb21ldHJ5XCIsXHJcbiAgICBcInBvbHloZWRyb25CdWZmZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJyaW5nQnVmZmVyR2VvbWV0cnlcIixcclxuICAgIFwic2hhcGVCdWZmZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJzcGhlcmVCdWZmZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJ0ZXRyYWhlZHJvbkJ1ZmZlckdlb21ldHJ5XCIsXHJcbiAgICBcInRvcnVzQnVmZmVyR2VvbWV0cnlcIixcclxuICAgIFwidG9ydXNLbm90QnVmZmVyR2VvbWV0cnlcIixcclxuICAgIFwidHViZUJ1ZmZlckdlb21ldHJ5XCIsXHJcbiAgICBcIndpcmVmcmFtZUdlb21ldHJ5XCIsXHJcbiAgICBcInRldHJhaGVkcm9uR2VvbWV0cnlcIixcclxuICAgIFwib2N0YWhlZHJvbkdlb21ldHJ5XCIsXHJcbiAgICBcImljb3NhaGVkcm9uR2VvbWV0cnlcIixcclxuICAgIFwiZG9kZWNhaGVkcm9uR2VvbWV0cnlcIixcclxuICAgIFwicG9seWhlZHJvbkdlb21ldHJ5XCIsXHJcbiAgICBcInR1YmVHZW9tZXRyeVwiLFxyXG4gICAgXCJ0b3J1c0tub3RHZW9tZXRyeVwiLFxyXG4gICAgXCJ0b3J1c0dlb21ldHJ5XCIsXHJcbiAgICBcInNwaGVyZUdlb21ldHJ5XCIsXHJcbiAgICBcInJpbmdHZW9tZXRyeVwiLFxyXG4gICAgXCJwbGFuZUdlb21ldHJ5XCIsXHJcbiAgICBcImxhdGhlR2VvbWV0cnlcIixcclxuICAgIFwic2hhcGVHZW9tZXRyeVwiLFxyXG4gICAgXCJleHRydWRlR2VvbWV0cnlcIixcclxuICAgIFwiZWRnZXNHZW9tZXRyeVwiLFxyXG4gICAgXCJjb25lR2VvbWV0cnlcIixcclxuICAgIFwiY3lsaW5kZXJHZW9tZXRyeVwiLFxyXG4gICAgXCJjaXJjbGVHZW9tZXRyeVwiLFxyXG4gICAgXCJib3hHZW9tZXRyeVwiLFxyXG4gICAgXCJjYXBzdWxlR2VvbWV0cnlcIixcclxuICAgIFwibWF0ZXJpYWxcIixcclxuICAgIFwic2hhZG93TWF0ZXJpYWxcIixcclxuICAgIFwic3ByaXRlTWF0ZXJpYWxcIixcclxuICAgIFwicmF3U2hhZGVyTWF0ZXJpYWxcIixcclxuICAgIFwic2hhZGVyTWF0ZXJpYWxcIixcclxuICAgIFwicG9pbnRzTWF0ZXJpYWxcIixcclxuICAgIFwibWVzaFBoeXNpY2FsTWF0ZXJpYWxcIixcclxuICAgIFwibWVzaFN0YW5kYXJkTWF0ZXJpYWxcIixcclxuICAgIFwibWVzaFBob25nTWF0ZXJpYWxcIixcclxuICAgIFwibWVzaFRvb25NYXRlcmlhbFwiLFxyXG4gICAgXCJtZXNoTm9ybWFsTWF0ZXJpYWxcIixcclxuICAgIFwibWVzaExhbWJlcnRNYXRlcmlhbFwiLFxyXG4gICAgXCJtZXNoRGVwdGhNYXRlcmlhbFwiLFxyXG4gICAgXCJtZXNoRGlzdGFuY2VNYXRlcmlhbFwiLFxyXG4gICAgXCJtZXNoQmFzaWNNYXRlcmlhbFwiLFxyXG4gICAgXCJtZXNoTWF0Y2FwTWF0ZXJpYWxcIixcclxuICAgIFwibGluZURhc2hlZE1hdGVyaWFsXCIsXHJcbiAgICBcImxpbmVCYXNpY01hdGVyaWFsXCIsXHJcbiAgICBcInByaW1pdGl2ZVwiLFxyXG4gICAgXCJsaWdodFwiLFxyXG4gICAgXCJzcG90TGlnaHRTaGFkb3dcIixcclxuICAgIFwic3BvdExpZ2h0XCIsXHJcbiAgICBcInBvaW50TGlnaHRcIixcclxuICAgIFwicmVjdEFyZWFMaWdodFwiLFxyXG4gICAgXCJoZW1pc3BoZXJlTGlnaHRcIixcclxuICAgIFwiZGlyZWN0aW9uYWxMaWdodFNoYWRvd1wiLFxyXG4gICAgXCJkaXJlY3Rpb25hbExpZ2h0XCIsXHJcbiAgICBcImFtYmllbnRMaWdodFwiLFxyXG4gICAgXCJsaWdodFNoYWRvd1wiLFxyXG4gICAgXCJhbWJpZW50TGlnaHRQcm9iZVwiLFxyXG4gICAgXCJoZW1pc3BoZXJlTGlnaHRQcm9iZVwiLFxyXG4gICAgXCJsaWdodFByb2JlXCIsXHJcbiAgICBcInNwb3RMaWdodEhlbHBlclwiLFxyXG4gICAgXCJza2VsZXRvbkhlbHBlclwiLFxyXG4gICAgXCJwb2ludExpZ2h0SGVscGVyXCIsXHJcbiAgICBcImhlbWlzcGhlcmVMaWdodEhlbHBlclwiLFxyXG4gICAgXCJncmlkSGVscGVyXCIsXHJcbiAgICBcInBvbGFyR3JpZEhlbHBlclwiLFxyXG4gICAgXCJkaXJlY3Rpb25hbExpZ2h0SGVscGVyXCIsXHJcbiAgICBcImNhbWVyYUhlbHBlclwiLFxyXG4gICAgXCJib3hIZWxwZXJcIixcclxuICAgIFwiYm94M0hlbHBlclwiLFxyXG4gICAgXCJwbGFuZUhlbHBlclwiLFxyXG4gICAgXCJhcnJvd0hlbHBlclwiLFxyXG4gICAgXCJheGVzSGVscGVyXCIsXHJcbiAgICBcInRleHR1cmVcIixcclxuICAgIFwidmlkZW9UZXh0dXJlXCIsXHJcbiAgICBcImRhdGFUZXh0dXJlXCIsXHJcbiAgICBcImRhdGFUZXh0dXJlM0RcIixcclxuICAgIFwiY29tcHJlc3NlZFRleHR1cmVcIixcclxuICAgIFwiY3ViZVRleHR1cmVcIixcclxuICAgIFwiY2FudmFzVGV4dHVyZVwiLFxyXG4gICAgXCJkZXB0aFRleHR1cmVcIixcclxuICAgIFwicmF5Y2FzdGVyXCIsXHJcbiAgICBcInZlY3RvcjJcIixcclxuICAgIFwidmVjdG9yM1wiLFxyXG4gICAgXCJ2ZWN0b3I0XCIsXHJcbiAgICBcImV1bGVyXCIsXHJcbiAgICBcIm1hdHJpeDNcIixcclxuICAgIFwibWF0cml4NFwiLFxyXG4gICAgXCJxdWF0ZXJuaW9uXCIsXHJcbiAgICBcImJ1ZmZlckF0dHJpYnV0ZVwiLFxyXG4gICAgXCJmbG9hdDE2QnVmZmVyQXR0cmlidXRlXCIsXHJcbiAgICBcImZsb2F0MzJCdWZmZXJBdHRyaWJ1dGVcIixcclxuICAgIFwiZmxvYXQ2NEJ1ZmZlckF0dHJpYnV0ZVwiLFxyXG4gICAgXCJpbnQ4QnVmZmVyQXR0cmlidXRlXCIsXHJcbiAgICBcImludDE2QnVmZmVyQXR0cmlidXRlXCIsXHJcbiAgICBcImludDMyQnVmZmVyQXR0cmlidXRlXCIsXHJcbiAgICBcInVpbnQ4QnVmZmVyQXR0cmlidXRlXCIsXHJcbiAgICBcInVpbnQxNkJ1ZmZlckF0dHJpYnV0ZVwiLFxyXG4gICAgXCJ1aW50MzJCdWZmZXJBdHRyaWJ1dGVcIixcclxuICAgIFwiaW5zdGFuY2VkQnVmZmVyQXR0cmlidXRlXCIsXHJcbiAgICBcImNvbG9yXCIsXHJcbiAgICBcImZvZ1wiLFxyXG4gICAgXCJmb2dFeHAyXCIsXHJcbiAgICBcInNoYXBlXCIsXHJcbiAgICBcImNvbG9yU2hpZnRNYXRlcmlhbFwiXHJcbl07XHJcblxyXG5jb25zdCBkcmVpRWxlbXMgPSBbXHJcbiAgICBcIkFzY2lpUmVuZGVyZXJcIixcclxuICAgIFwiQmlsbGJvYXJkXCIsXHJcbiAgICBcIkNsb25lXCIsXHJcbiAgICBcIkNvbXB1dGVkQXR0cmlidXRlXCIsXHJcbiAgICBcIkRlY2FsXCIsXHJcbiAgICBcIkVkZ2VzXCIsXHJcbiAgICBcIkVmZmVjdHNcIixcclxuICAgIFwiR3JhZGllbnRUZXh0dXJlXCIsXHJcbiAgICBcIk1hcmNoaW5nQ3ViZXNcIixcclxuICAgIFwiT3V0bGluZXNcIixcclxuICAgIFwiUG9zaXRpb25hbEF1ZGlvXCIsXHJcbiAgICBcIlNhbXBsZXJcIixcclxuICAgIFwiU2NyZWVuU2l6ZXJcIixcclxuICAgIFwiU2NyZWVuU3BhY2VcIixcclxuICAgIFwiU3BsYXRcIixcclxuICAgIFwiU3ZnXCIsXHJcbiAgICBcIlRleHRcIixcclxuICAgIFwiVGV4dDNEXCIsXHJcbiAgICBcIlRyYWlsXCIsXHJcbiAgICBcIkN1YmVDYW1lcmFcIixcclxuICAgIFwiT3J0aG9ncmFwaGljQ2FtZXJhXCIsXHJcbiAgICBcIlBlcnNwZWN0aXZlQ2FtZXJhXCIsXHJcbiAgICBcIkNhbWVyYUNvbnRyb2xzXCIsXHJcbiAgICBcIkZhY2VDb250cm9sc1wiLFxyXG4gICAgXCJLZXlib2FyZENvbnRyb2xzXCIsXHJcbiAgICBcIk1vdGlvblBhdGhDb250cm9sc1wiLFxyXG4gICAgXCJQcmVzZW50YXRpb25Db250cm9sc1wiLFxyXG4gICAgXCJTY3JvbGxDb250cm9sc1wiLFxyXG4gICAgXCJEcmFnQ29udHJvbHNcIixcclxuICAgIFwiR2l6bW9IZWxwZXJcIixcclxuICAgIFwiR3JpZFwiLFxyXG4gICAgXCJIZWxwZXJcIixcclxuICAgIFwiUGl2b3RDb250cm9sc1wiLFxyXG4gICAgXCJUcmFuc2Zvcm1Db250cm9sc1wiLFxyXG4gICAgXCJDdWJlVGV4dHVyZVwiLFxyXG4gICAgXCJGYnhcIixcclxuICAgIFwiR2x0ZlwiLFxyXG4gICAgXCJLdHgyXCIsXHJcbiAgICBcIkxvYWRlclwiLFxyXG4gICAgXCJQcm9ncmVzc1wiLFxyXG4gICAgXCJTY3JlZW5WaWRlb1RleHR1cmVcIixcclxuICAgIFwiVGV4dHVyZVwiLFxyXG4gICAgXCJUcmFpbFRleHR1cmVcIixcclxuICAgIFwiVmlkZW9UZXh0dXJlXCIsXHJcbiAgICBcIldlYmNhbVZpZGVvVGV4dHVyZVwiLFxyXG4gICAgXCJDeWNsZVJheWNhc3RcIixcclxuICAgIFwiRGV0ZWN0R1BVXCIsXHJcbiAgICBcIkV4YW1wbGVcIixcclxuICAgIFwiRmFjZUxhbmRtYXJrZXJcIixcclxuICAgIFwiRmJvXCIsXHJcbiAgICBcIkh0bWxcIixcclxuICAgIFwiU2VsZWN0XCIsXHJcbiAgICBcIlNwcml0ZUFuaW1hdG9yXCIsXHJcbiAgICBcIlN0YXRzR2xcIixcclxuICAgIFwiU3RhdHNcIixcclxuICAgIFwiVHJhaWxcIixcclxuICAgIFwiV2lyZWZyYW1lXCIsXHJcbiAgICBcIkN1cnZlTW9kaWZpZXJcIixcclxuICAgIFwiQWRhcHRpdmVEcHJcIixcclxuICAgIFwiQWRhcHRpdmVFdmVudHNcIixcclxuICAgIFwiQmFrZVNoYWRvd3NcIixcclxuICAgIFwiQnZoXCIsXHJcbiAgICBcIkRldGFpbGVkXCIsXHJcbiAgICBcIkluc3RhbmNlc1wiLFxyXG4gICAgXCJNZXJnZWRcIixcclxuICAgIFwibWVzaEJvdW5kc1wiLFxyXG4gICAgXCJQZXJmb3JtYW5jZU1vbml0b3JcIixcclxuICAgIFwiUG9pbnRzXCIsXHJcbiAgICBcIlByZWxvYWRcIixcclxuICAgIFwiU2VnbWVudHNcIixcclxuICAgIFwiRmlzaGV5ZVwiLFxyXG4gICAgXCJIdWRcIixcclxuICAgIFwiTWFza1wiLFxyXG4gICAgXCJNZXNoUG9ydGFsTWF0ZXJpYWxcIixcclxuICAgIFwiUmVuZGVyQ3ViZVRleHR1cmVcIixcclxuICAgIFwiUmVuZGVyVGV4dHVyZVwiLFxyXG4gICAgXCJWaWV3XCIsXHJcbiAgICBcIk1lc2hEaXNjYXJkTWF0ZXJpYWxcIixcclxuICAgIFwiTWVzaERpc3RvcnRNYXRlcmlhbFwiLFxyXG4gICAgXCJNZXNoUmVmbGVjdG9yTWF0ZXJpYWxcIixcclxuICAgIFwiTWVzaFJlZnJhY3Rpb25NYXRlcmlhbFwiLFxyXG4gICAgXCJNZXNoVHJhbnNtaXNzaW9uTWF0ZXJpYWxcIixcclxuICAgIFwiTWVzaFdvYmJsZU1hdGVyaWFsXCIsXHJcbiAgICBcIlBvaW50TWF0ZXJpYWxcIixcclxuICAgIFwic2hhZGVyTWF0ZXJpYWxcIixcclxuICAgIFwiU29mdFNoYWRvd3NcIixcclxuICAgIFwiQ2F0bXVsbFJvbUxpbmVcIixcclxuICAgIFwiQ3ViaWNCZXppZXJMaW5lXCIsXHJcbiAgICBcIkZhY2VtZXNoXCIsXHJcbiAgICBcIkxpbmVcIixcclxuICAgIFwiTWVzaFwiLFxyXG4gICAgXCJRdWFkcmF0aWNCZXppZXJMaW5lXCIsXHJcbiAgICBcIlJvdW5kZWRCb3hcIixcclxuICAgIFwiU2NyZWVuUXVhZFwiLFxyXG4gICAgXCJBY2N1bXVsYXRpdmVTaGFkb3dzXCIsXHJcbiAgICBcIkJhY2tkcm9wXCIsXHJcbiAgICBcIkJCQW5jaG9yXCIsXHJcbiAgICBcIkJvdW5kc1wiLFxyXG4gICAgXCJDYW1lcmFTaGFrZVwiLFxyXG4gICAgXCJDYXVzdGljc1wiLFxyXG4gICAgXCJDZW50ZXJcIixcclxuICAgIFwiQ2xvdWRcIixcclxuICAgIFwiQ29udGFjdFNoYWRvd3NcIixcclxuICAgIFwiRW52aXJvbm1lbnRcIixcclxuICAgIFwiRmxvYXRcIixcclxuICAgIFwiTGlnaHRmb3JtZXJcIixcclxuICAgIFwiTWF0Y2FwVGV4dHVyZVwiLFxyXG4gICAgXCJOb3JtYWxUZXh0dXJlXCIsXHJcbiAgICBcIlJhbmRvbWl6ZWRMaWdodFwiLFxyXG4gICAgXCJSZXNpemVcIixcclxuICAgIFwiU2hhZG93QWxwaGFcIixcclxuICAgIFwiU2hhZG93XCIsXHJcbiAgICBcIlNreVwiLFxyXG4gICAgXCJTcGFya2xlc1wiLFxyXG4gICAgXCJTcG90TGlnaHRTaGFkb3dcIixcclxuICAgIFwiU3BvdExpZ2h0XCIsXHJcbiAgICBcIlN0YWdlXCIsXHJcbiAgICBcIlN0YXJzXCIsXHJcbiAgICBcIk9yYml0Q29udHJvbHNcIlxyXG5dO1xyXG5cclxuY29uc3Qgc2hvdWxkVGFnID0gKG5hbWUpID0+ICF0aHJlZUZpYmVyRWxlbXMuaW5jbHVkZXMobmFtZSkgJiYgIWRyZWlFbGVtcy5pbmNsdWRlcyhuYW1lKTtcclxuXHJcbi8vIFx1Mjc5NSBDb2xsZWN0IGFsaWFzZXMgb2YgdGhlIE5leHQuanMgPEltYWdlPiBjb21wb25lbnQgc28gd2UgY2FuIHJlbGlhYmx5IHRhZyBpdCBldmVuIGlmIGl0IHdhcyByZW5hbWVkLlxyXG5jb25zdCBpc05leHRJbWFnZUFsaWFzID0gKGFsaWFzZXMsIG5hbWUpID0+IGFsaWFzZXMuaGFzKG5hbWUpO1xyXG5cclxuY29uc3QgZXh0cmFjdExpdGVyYWxWYWx1ZSA9IChub2RlKSA9PiB7XHJcbiAgICBpZiAoIW5vZGUpIHJldHVybiB1bmRlZmluZWQ7XHJcbiAgICBzd2l0Y2ggKG5vZGUudHlwZSkge1xyXG4gICAgICAgIGNhc2UgJ1N0cmluZ0xpdGVyYWwnOlxyXG4gICAgICAgICAgICByZXR1cm4gbm9kZS52YWx1ZTtcclxuICAgICAgICBjYXNlICdOdW1lcmljTGl0ZXJhbCc6XHJcbiAgICAgICAgICAgIHJldHVybiBub2RlLnZhbHVlO1xyXG4gICAgICAgIGNhc2UgJ0Jvb2xlYW5MaXRlcmFsJzpcclxuICAgICAgICAgICAgcmV0dXJuIG5vZGUudmFsdWU7XHJcbiAgICAgICAgY2FzZSAnT2JqZWN0RXhwcmVzc2lvbic6XHJcbiAgICAgICAgICAgIGNvbnN0IG9iaiA9IHt9O1xyXG4gICAgICAgICAgICBmb3IgKGNvbnN0IHByb3Agb2Ygbm9kZS5wcm9wZXJ0aWVzKSB7XHJcbiAgICAgICAgICAgICAgICBpZiAocHJvcC50eXBlID09PSAnT2JqZWN0UHJvcGVydHknICYmICFwcm9wLmNvbXB1dGVkKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgY29uc3Qga2V5ID0gcHJvcC5rZXkudHlwZSA9PT0gJ0lkZW50aWZpZXInID8gcHJvcC5rZXkubmFtZSA6IHByb3Aua2V5LnZhbHVlO1xyXG4gICAgICAgICAgICAgICAgICAgIG9ialtrZXldID0gZXh0cmFjdExpdGVyYWxWYWx1ZShwcm9wLnZhbHVlKTtcclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICByZXR1cm4gb2JqO1xyXG4gICAgICAgIGNhc2UgJ0FycmF5RXhwcmVzc2lvbic6XHJcbiAgICAgICAgICAgIHJldHVybiBub2RlLmVsZW1lbnRzLm1hcCgoZWwpID0+IGV4dHJhY3RMaXRlcmFsVmFsdWUoZWwpKTtcclxuICAgICAgICBkZWZhdWx0OlxyXG4gICAgICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xyXG4gICAgfVxyXG59O1xyXG5cclxuY29uc3QgZmluZFZhcmlhYmxlRGVjbGFyYXRpb25zID0gKGFzdCkgPT4ge1xyXG4gICAgY29uc3QgdmFyaWFibGVzID0gbmV3IE1hcCgpO1xyXG4gICAgd2Fsayhhc3QsIHtcclxuICAgICAgICBlbnRlcihub2RlKSB7XHJcbiAgICAgICAgICAgIC8vIEhhbmRsZSBjb25zdC9sZXQvdmFyIGRlY2xhcmF0aW9uc1xyXG4gICAgICAgICAgICBpZiAobm9kZS50eXBlID09PSAnVmFyaWFibGVEZWNsYXJhdGlvbicpIHtcclxuICAgICAgICAgICAgICAgIGZvciAoY29uc3QgZGVjbGFyYXRvciBvZiBub2RlLmRlY2xhcmF0aW9ucykge1xyXG4gICAgICAgICAgICAgICAgICAgIGlmIChkZWNsYXJhdG9yLmlkLnR5cGUgPT09ICdJZGVudGlmaWVyJyAmJiBkZWNsYXJhdG9yLmluaXQpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgdmFyTmFtZSA9IGRlY2xhcmF0b3IuaWQubmFtZTtcclxuICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgdmFsdWUgPSBleHRyYWN0TGl0ZXJhbFZhbHVlKGRlY2xhcmF0b3IuaW5pdCk7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlcy5zZXQodmFyTmFtZSwge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgbmFtZTogdmFyTmFtZSxcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU6IEFycmF5LmlzQXJyYXkodmFsdWUpID8gJ2FycmF5JyA6IHR5cGVvZiB2YWx1ZSA9PT0gJ29iamVjdCcgPyAnb2JqZWN0JyA6ICdwcmltaXRpdmUnLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWUsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBhcnJheUl0ZW1zOiBBcnJheS5pc0FycmF5KHZhbHVlKSA/IHZhbHVlIDogdW5kZWZpbmVkLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgbG9jOiBkZWNsYXJhdG9yLmxvYz8uc3RhcnRcclxuICAgICAgICAgICAgICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfVxyXG4gICAgfSk7XHJcbiAgICByZXR1cm4gdmFyaWFibGVzO1xyXG59O1xyXG5cclxuY29uc3QgZmluZE1hcENvbnRleHQgPSAobm9kZSwgdmFyaWFibGVzKSA9PiB7XHJcbiAgICAvLyBXYWxrIHVwIHRoZSB0cmVlIHRvIGZpbmQgaWYgdGhpcyBKU1ggZWxlbWVudCBpcyBpbnNpZGUgYSBtYXAgY2FsbFxyXG4gICAgbGV0IGN1cnJlbnQgPSBub2RlO1xyXG4gICAgbGV0IGRlcHRoID0gMDtcclxuICAgIGNvbnN0IG1heERlcHRoID0gMTA7IC8vIFByZXZlbnQgaW5maW5pdGUgbG9vcHNcclxuICAgIFxyXG4gICAgd2hpbGUgKGN1cnJlbnQgJiYgZGVwdGggPCBtYXhEZXB0aCkge1xyXG4gICAgICAgIGlmIChjdXJyZW50LnR5cGUgPT09ICdDYWxsRXhwcmVzc2lvbicgJiZcclxuICAgICAgICAgICAgY3VycmVudC5jYWxsZWU/LnR5cGUgPT09ICdNZW1iZXJFeHByZXNzaW9uJyAmJlxyXG4gICAgICAgICAgICBjdXJyZW50LmNhbGxlZT8ucHJvcGVydHk/Lm5hbWUgPT09ICdtYXAnKSB7XHJcbiAgICAgICAgICAgIC8vIEZvdW5kIGEgLm1hcCgpIGNhbGwsIGNoZWNrIGlmIGl0J3Mgb24gYSBrbm93biBhcnJheVxyXG4gICAgICAgICAgICBjb25zdCBhcnJheU5hbWUgPSBjdXJyZW50LmNhbGxlZS5vYmplY3Q/Lm5hbWU7XHJcbiAgICAgICAgICAgIGNvbnN0IG1hcENhbGxiYWNrID0gY3VycmVudC5hcmd1bWVudHM/LlswXTtcclxuICAgICAgICAgICAgXHJcbiAgICAgICAgICAgIGlmIChhcnJheU5hbWUgJiYgbWFwQ2FsbGJhY2s/LnR5cGUgPT09ICdBcnJvd0Z1bmN0aW9uRXhwcmVzc2lvbicpIHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IGl0ZW1QYXJhbSA9IG1hcENhbGxiYWNrLnBhcmFtcz8uWzBdO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgaW5kZXhQYXJhbSA9IG1hcENhbGxiYWNrLnBhcmFtcz8uWzFdO1xyXG4gICAgICAgICAgICAgICAgXHJcbiAgICAgICAgICAgICAgICBpZiAoaXRlbVBhcmFtPy50eXBlID09PSAnSWRlbnRpZmllcicpIHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCB2YXJJbmZvID0gdmFyaWFibGVzLmdldChhcnJheU5hbWUpO1xyXG4gICAgICAgICAgICAgICAgICAgIHJldHVybiB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGFycmF5TmFtZSxcclxuICAgICAgICAgICAgICAgICAgICAgICAgaXRlbVZhck5hbWU6IGl0ZW1QYXJhbS5uYW1lLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICBhcnJheUl0ZW1zOiB2YXJJbmZvPy5hcnJheUl0ZW1zLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICBhcnJheUxvYzogdmFySW5mbz8ubG9jLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICBpbmRleFZhck5hbWU6IGluZGV4UGFyYW0/LnR5cGUgPT09ICdJZGVudGlmaWVyJyA/IGluZGV4UGFyYW0ubmFtZSA6IHVuZGVmaW5lZFxyXG4gICAgICAgICAgICAgICAgICAgIH07XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9XHJcbiAgICAgICAgY3VycmVudCA9IGN1cnJlbnQucGFyZW50O1xyXG4gICAgICAgIGRlcHRoKys7XHJcbiAgICB9XHJcbiAgICBcclxuICAgIHJldHVybiBudWxsO1xyXG59O1xyXG5cclxuY29uc3QgZ2V0U2VtYW50aWNOYW1lID0gKG5vZGUsIG1hcENvbnRleHQsIGltYWdlQWxpYXNlcykgPT4ge1xyXG4gICAgY29uc3QgZ2V0TmFtZSA9ICgpID0+IHtcclxuICAgICAgICBpZiAobm9kZS5uYW1lLnR5cGUgPT09ICdKU1hJZGVudGlmaWVyJykgcmV0dXJuIG5vZGUubmFtZS5uYW1lO1xyXG4gICAgICAgIGlmIChub2RlLm5hbWUudHlwZSA9PT0gJ0pTWE1lbWJlckV4cHJlc3Npb24nKSBcclxuICAgICAgICAgICAgcmV0dXJuIGAke25vZGUubmFtZS5vYmplY3QubmFtZX0uJHtub2RlLm5hbWUucHJvcGVydHkubmFtZX1gO1xyXG4gICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgfTtcclxuICAgIFxyXG4gICAgY29uc3QgdGFnTmFtZSA9IGdldE5hbWUoKTtcclxuICAgIGlmICghdGFnTmFtZSkgcmV0dXJuIG51bGw7XHJcbiAgICBcclxuICAgIC8vIEZvciBOZXh0LmpzIEltYWdlIGNvbXBvbmVudHMsIGFsd2F5cyByZXR1cm4gJ2ltZycgc28gdGhlIG5hbWUgaXMgYSB2YWxpZCBIVE1MIHRhZy5cclxuICAgIGlmIChpc05leHRJbWFnZUFsaWFzKGltYWdlQWxpYXNlcywgdGFnTmFtZSkpIHtcclxuICAgICAgICByZXR1cm4gJ2ltZyc7XHJcbiAgICB9XHJcbiAgICBcclxuICAgIHJldHVybiB0YWdOYW1lO1xyXG59O1xyXG5cclxuLyogXHVEODNEXHVERTgwIE1haW4gdHJhbnNmb3JtYXRpb24gZnVuY3Rpb25cclxuXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwICovXHJcbmZ1bmN0aW9uIHRyYW5zZm9ybVNvdXJjZShzcmMsIGZpbGVuYW1lKSB7XHJcbiAgICBpZiAoL25vZGVfbW9kdWxlcy8udGVzdChmaWxlbmFtZSkpIHtcclxuICAgICAgICByZXR1cm4geyBjb2RlOiBzcmMgfTtcclxuICAgIH1cclxuXHJcbiAgICB0cnkge1xyXG4gICAgICAgIGNvbnN0IGFzdCA9IHBhcnNlKHNyYywge1xyXG4gICAgICAgICAgICBzb3VyY2VUeXBlOiAnbW9kdWxlJyxcclxuICAgICAgICAgICAgcGx1Z2luczogWydqc3gnLCAndHlwZXNjcmlwdCddLFxyXG4gICAgICAgIH0pO1xyXG4gICAgICAgIFxyXG4gICAgICAgIGNvbnN0IG1zID0gbmV3IE1hZ2ljU3RyaW5nKHNyYyk7XHJcbiAgICAgICAgY29uc3QgcmVsID0gcGF0aC5yZWxhdGl2ZShwcm9jZXNzLmN3ZCgpLCBmaWxlbmFtZSk7XHJcbiAgICAgICAgbGV0IG11dGF0ZWQgPSBmYWxzZTtcclxuICAgICAgICBcclxuICAgICAgICAvLyBBZGQgcGFyZW50IHJlZmVyZW5jZXMgdG8gQVNUIG5vZGVzIGZvciB1cHdhcmQgdHJhdmVyc2FsIChub24tZW51bWVyYWJsZSB0byBhdm9pZCBpbmZpbml0ZSByZWN1cnNpb24pXHJcbiAgICAgICAgd2Fsayhhc3QsIHtcclxuICAgICAgICAgICAgZW50ZXIobm9kZSwgcGFyZW50KSB7XHJcbiAgICAgICAgICAgICAgICBpZiAocGFyZW50ICYmICFPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwobm9kZSwgJ3BhcmVudCcpKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KG5vZGUsICdwYXJlbnQnLCB7IHZhbHVlOiBwYXJlbnQsIGVudW1lcmFibGU6IGZhbHNlIH0pO1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfSk7XHJcbiAgICAgICAgXHJcbiAgICAgICAgLy8gMFx1RkUwRlx1MjBFMyBDb2xsZWN0IHZhcmlhYmxlIGRlY2xhcmF0aW9ucyBmaXJzdFxyXG4gICAgICAgIGNvbnN0IHZhcmlhYmxlcyA9IGZpbmRWYXJpYWJsZURlY2xhcmF0aW9ucyhhc3QpO1xyXG4gICAgICAgIFxyXG4gICAgICAgIC8vIDFcdUZFMEZcdTIwRTMgR2F0aGVyIGxvY2FsIGlkZW50aWZpZXJzIHRoYXQgcmVmZXJlbmNlIGBuZXh0L2ltYWdlYC5cclxuICAgICAgICBjb25zdCBpbWFnZUFsaWFzZXMgPSBuZXcgU2V0KCk7XHJcbiAgICAgICAgd2Fsayhhc3QsIHtcclxuICAgICAgICAgICAgZW50ZXIobm9kZSkge1xyXG4gICAgICAgICAgICAgICAgaWYgKG5vZGUudHlwZSA9PT0gJ0ltcG9ydERlY2xhcmF0aW9uJyAmJlxyXG4gICAgICAgICAgICAgICAgICAgIG5vZGUuc291cmNlLnZhbHVlID09PSAnbmV4dC9pbWFnZScpIHtcclxuICAgICAgICAgICAgICAgICAgICBmb3IgKGNvbnN0IHNwZWMgb2Ygbm9kZS5zcGVjaWZpZXJzKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGltYWdlQWxpYXNlcy5hZGQoc3BlYy5sb2NhbC5uYW1lKTtcclxuICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIH0sXHJcbiAgICAgICAgfSk7XHJcbiAgICAgICAgXHJcbiAgICAgICAgLy8gMlx1RkUwRlx1MjBFMyBJbmplY3QgYXR0cmlidXRlcyB3aXRoIGVuaGFuY2VkIHNlbWFudGljIGNvbnRleHQuXHJcbiAgICAgICAgd2Fsayhhc3QsIHtcclxuICAgICAgICAgICAgZW50ZXIobm9kZSkge1xyXG4gICAgICAgICAgICAgICAgaWYgKG5vZGUudHlwZSAhPT0gJ0pTWE9wZW5pbmdFbGVtZW50JykgcmV0dXJuO1xyXG4gICAgICAgICAgICAgICAgXHJcbiAgICAgICAgICAgICAgICBjb25zdCBtYXBDb250ZXh0ID0gZmluZE1hcENvbnRleHQobm9kZSwgdmFyaWFibGVzKTtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHNlbWFudGljTmFtZSA9IGdldFNlbWFudGljTmFtZShub2RlLCBtYXBDb250ZXh0LCBpbWFnZUFsaWFzZXMpO1xyXG4gICAgICAgICAgICAgICAgXHJcbiAgICAgICAgICAgICAgICBpZiAoIXNlbWFudGljTmFtZSB8fFxyXG4gICAgICAgICAgICAgICAgICAgIFsnRnJhZ21lbnQnLCAnUmVhY3QuRnJhZ21lbnQnXS5pbmNsdWRlcyhzZW1hbnRpY05hbWUpIHx8XHJcbiAgICAgICAgICAgICAgICAgICAgKCFpc05leHRJbWFnZUFsaWFzKGltYWdlQWxpYXNlcywgc2VtYW50aWNOYW1lLnNwbGl0KCctJylbMF0pICYmXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICFzaG91bGRUYWcoc2VtYW50aWNOYW1lKSkpIHJldHVybjtcclxuICAgICAgICAgICAgICAgIFxyXG4gICAgICAgICAgICAgICAgY29uc3QgeyBsaW5lLCBjb2x1bW4gfSA9IG5vZGUubG9jLnN0YXJ0O1xyXG4gICAgICAgICAgICAgICAgbGV0IG9yY2hpZHNJZCA9IGAke3JlbH06JHtsaW5lfToke2NvbHVtbn1gO1xyXG4gICAgICAgICAgICAgICAgXHJcbiAgICAgICAgICAgICAgICAvLyBFbmhhbmNlIHRoZSBJRCB3aXRoIGNvbnRleHQgaWYgd2UgaGF2ZSBtYXAgaW5mb3JtYXRpb25cclxuICAgICAgICAgICAgICAgIGlmIChtYXBDb250ZXh0KSB7XHJcbiAgICAgICAgICAgICAgICAgICAgb3JjaGlkc0lkICs9IGBAJHttYXBDb250ZXh0LmFycmF5TmFtZX1gO1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgXHJcbiAgICAgICAgICAgICAgICAvLyBcdUQ4M0RcdUREMEQgQXBwZW5kIHJlZmVyZW5jZWQgdmFyaWFibGUgbG9jYXRpb25zIGZvciBzaW1wbGUgaWRlbnRpZmllciByZWZlcmVuY2VzIGluIHByb3BzXHJcbiAgICAgICAgICAgICAgICBub2RlLmF0dHJpYnV0ZXM/LmZvckVhY2goKGF0dHIpID0+IHtcclxuICAgICAgICAgICAgICAgICAgICBpZiAoYXR0ci50eXBlID09PSAnSlNYQXR0cmlidXRlJyAmJlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBhdHRyLnZhbHVlPy50eXBlID09PSAnSlNYRXhwcmVzc2lvbkNvbnRhaW5lcicgJiZcclxuICAgICAgICAgICAgICAgICAgICAgICAgYXR0ci52YWx1ZS5leHByZXNzaW9uPy50eXBlID09PSAnSWRlbnRpZmllcicpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgcmVmTmFtZSA9IGF0dHIudmFsdWUuZXhwcmVzc2lvbi5uYW1lO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICBjb25zdCB2YXJJbmZvID0gdmFyaWFibGVzLmdldChyZWZOYW1lKTtcclxuICAgICAgICAgICAgICAgICAgICAgICAgXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGlmICh2YXJJbmZvKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvcmNoaWRzSWQgKz0gYEAke3JlZk5hbWV9YDtcclxuICAgICAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgIH0pO1xyXG4gICAgICAgICAgICAgICAgXHJcbiAgICAgICAgICAgICAgICAvLyBcdUQ4M0RcdURDQ0QgSWYgaW5zaWRlIGEgbWFwIGNvbnRleHQgYW5kIHdlIGhhdmUgYW4gaW5kZXggdmFyaWFibGUsIGluamVjdCBkYXRhLW1hcC1pbmRleFxyXG4gICAgICAgICAgICAgICAgaWYgKG1hcENvbnRleHQ/LmluZGV4VmFyTmFtZSkge1xyXG4gICAgICAgICAgICAgICAgICAgIG1zLmFwcGVuZExlZnQobm9kZS5uYW1lLmVuZCwgYCBkYXRhLW1hcC1pbmRleD17JHttYXBDb250ZXh0LmluZGV4VmFyTmFtZX19YCk7XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICBcclxuICAgICAgICAgICAgICAgIG1zLmFwcGVuZExlZnQobm9kZS5uYW1lLmVuZCwgYCBkYXRhLW9yY2hpZHMtaWQ9XCIke29yY2hpZHNJZH1cIiBkYXRhLW9yY2hpZHMtbmFtZT1cIiR7c2VtYW50aWNOYW1lfVwiYCk7XHJcbiAgICAgICAgICAgICAgICBtdXRhdGVkID0gdHJ1ZTtcclxuICAgICAgICAgICAgfSxcclxuICAgICAgICB9KTtcclxuICAgICAgICBcclxuICAgICAgICBpZiAobXV0YXRlZCkge1xyXG4gICAgICAgICAgICByZXR1cm4ge1xyXG4gICAgICAgICAgICAgICAgY29kZTogbXMudG9TdHJpbmcoKSxcclxuICAgICAgICAgICAgICAgIG1hcDogbXMuZ2VuZXJhdGVNYXAoeyBoaXJlczogdHJ1ZSB9KVxyXG4gICAgICAgICAgICB9O1xyXG4gICAgICAgIH1cclxuICAgICAgICBcclxuICAgICAgICByZXR1cm4geyBjb2RlOiBzcmMgfTtcclxuICAgIH0gY2F0Y2ggKGVycikge1xyXG4gICAgICAgIGNvbnNvbGUuZXJyb3IoJ1tjb21wb25lbnRUYWdnZXJdIFBhcnNlIGVycm9yOicsIGVycik7XHJcbiAgICAgICAgcmV0dXJuIHsgY29kZTogc3JjIH07XHJcbiAgICB9XHJcbn1cclxuXHJcbmV4cG9ydCBmdW5jdGlvbiBjb21wb25lbnRUYWdnZXJQbHVnaW4oKSB7XHJcbiAgICByZXR1cm4ge1xyXG4gICAgICAgIG5hbWU6ICdjb21wb25lbnQtdGFnZ2VyJyxcclxuICAgICAgICBlbmZvcmNlOiAncHJlJyxcclxuICAgICAgICB0cmFuc2Zvcm0oc3JjLCBpZCkge1xyXG4gICAgICAgICAgICBpZiAoaWQuZW5kc1dpdGgoJy5qc3gnKSB8fCBpZC5lbmRzV2l0aCgnLnRzeCcpKSB7XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gdHJhbnNmb3JtU291cmNlKHNyYywgaWQpO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfVxyXG4gICAgfTtcclxufVxyXG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQWdXLFNBQVMsb0JBQW9CO0FBQzdYLE9BQU8sV0FBVztBQUNsQixPQUFPQSxXQUFVO0FBRWpCLFNBQVMsZUFBZTs7O0FDSnVaLFNBQVMsYUFBYTtBQUNyYyxPQUFPLGlCQUFpQjtBQUN4QixTQUFTLFlBQVk7QUFDckIsT0FBTyxVQUFVO0FBR2pCLElBQU0sa0JBQWtCO0FBQUEsRUFDcEI7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFDSjtBQUVBLElBQU0sWUFBWTtBQUFBLEVBQ2Q7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtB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
